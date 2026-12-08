# Windows PowerShell 5.1 / PowerShell 7
[CmdletBinding()]
param(
    [Parameter(Mandatory=$true)]
    [string]$PackageDirectory,
    [switch]$LaunchPortable
)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path -LiteralPath $PackageDirectory).Path
$required = @(
    'PDF360-Windows-x64-Setup.exe',
    'PDF360-Windows-x64.msi',
    'PDF360-Windows-x64-Portable.zip',
    'PDF360-Desktop-source.tar.gz',
    'LICENSE.txt'
)
$hashFile = Join-Path $root 'SHA256SUMS'
$hashes = @{}
foreach ($line in (Get-Content -LiteralPath $hashFile)) {
    if ($line -notmatch '^([0-9a-fA-F]{64})\s+([A-Za-z0-9._-]+)$') {
        throw 'Invalid checksum line or unsafe file name.'
    }
    $name = $Matches[2]
    if ($hashes.ContainsKey($name)) { throw "Duplicate checksum: $name" }
    $hashes[$name] = $Matches[1].ToLowerInvariant()
}
foreach ($name in $required) {
    if (-not $hashes.ContainsKey($name)) { throw "Missing checksum: $name" }
    $p = Join-Path $root $name
    if (-not (Test-Path -LiteralPath $p -PathType Leaf)) { throw "Missing file: $name" }
    $hash = (Get-FileHash -LiteralPath $p -Algorithm SHA256).Hash.ToLowerInvariant()
    if ($hash -ne $hashes[$name]) { throw "Checksum mismatch: $name" }
    Write-Host "[OK] SHA256 $name"
}
function Get-PEMachine([string]$File) {
    $stream = [IO.File]::OpenRead($File)
    $reader = New-Object IO.BinaryReader($stream)
    try {
        if ($reader.ReadUInt16() -ne 0x5A4D) { throw 'Invalid DOS header' }
        $stream.Position = 0x3c
        $offset = $reader.ReadInt32()
        if ($offset -lt 64 -or $offset -gt ($stream.Length - 6)) { throw 'Invalid PE offset' }
        $stream.Position = $offset
        if ($reader.ReadUInt32() -ne 0x4550) { throw 'Invalid PE header' }
        return $reader.ReadUInt16()
    } finally { $reader.Dispose() }
}
$setup = Join-Path $root 'PDF360-Windows-x64-Setup.exe'
$setupMachine = Get-PEMachine $setup
# NSIS launchers may be 32-bit even when the payload is x64.
if ($setupMachine -notin @(0x014c,0x8664)) { throw 'Unexpected installer PE architecture' }
Write-Host '[OK] Windows installer PE header'
$msi = [IO.File]::OpenRead((Join-Path $root 'PDF360-Windows-x64.msi'))
try {
    $signature = New-Object byte[] 8
    if ($msi.Read($signature,0,8) -ne 8 -or [BitConverter]::ToString($signature) -ne 'D0-CF-11-E0-A1-B1-1A-E1') { throw 'Invalid MSI compound-file header' }
} finally { $msi.Dispose() }
Write-Host '[OK] MSI compound-file header (not an installation test)'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$archive = [IO.Compression.ZipFile]::OpenRead((Join-Path $root 'PDF360-Windows-x64-Portable.zip'))
$allowed = @('PDF360-Portable.exe','portable.txt','LEEME.md','LICENSE.txt')
$temp = Join-Path ([IO.Path]::GetTempPath()) ('pdf360-acceptance-'+[Guid]::NewGuid().ToString('N'))
$process = $null
try {
    $seen = @{}
    foreach ($entry in $archive.Entries) {
        if ($entry.FullName -notin $allowed -or $seen.ContainsKey($entry.FullName)) { throw "Unexpected ZIP entry: $($entry.FullName)" }
        if ($entry.Length -le 0 -or $entry.Length -gt 2147483648) { throw 'Invalid ZIP entry size' }
        $seen[$entry.FullName] = $true
    }
    foreach ($name in $allowed) { if (-not $seen.ContainsKey($name)) { throw "Missing portable entry: $name" } }
    [IO.Directory]::CreateDirectory($temp) | Out-Null
    foreach ($entry in $archive.Entries) {
        [IO.Compression.ZipFileExtensions]::ExtractToFile($entry,(Join-Path $temp $entry.FullName),$false)
    }
    $exe = Join-Path $temp 'PDF360-Portable.exe'
    if ((Get-PEMachine $exe) -ne 0x8664) { throw 'Portable is not x64' }
    Write-Host '[OK] Portable ZIP and x64 executable'
    $sig = Get-AuthenticodeSignature -FilePath $exe
    Write-Host ("Authenticode status: " + $sig.Status)
    if (-not $LaunchPortable) {
        Write-Host 'Launch test not requested. No program has been executed.'
        return
    }
    $process = Start-Process -FilePath $exe -WorkingDirectory $temp -PassThru
    $ok = $false
    for ($i=0; $i -lt 90; $i++) {
        Start-Sleep -Seconds 1
        $process.Refresh()
        if ($process.HasExited) { throw 'Portable executable exited unexpectedly' }
        if ($process.MainWindowTitle -notlike '*PDF360*') { continue }
        $listeners = @(Get-NetTCPConnection -State Listen -OwningProcess $process.Id -ErrorAction SilentlyContinue | Where-Object { $_.LocalAddress -eq '127.0.0.1' -and $_.LocalPort -in (9527..9536) })
        foreach ($listener in $listeners) {
            try {
                $uri = 'http://127.0.0.1:' + $listener.LocalPort + '/es/'
                $res = Invoke-WebRequest -UseBasicParsing -Uri $uri -TimeoutSec 3
                if ($res.StatusCode -eq 200 -and $res.Content -match 'Tus PDF, en un solo lugar') { $ok = $true; break }
            } catch {}
        }
        if ($ok) { break }
    }
    if (-not $ok) { throw 'Portable window and own local server not verified' }
    if (-not (Test-Path -LiteralPath (Join-Path $temp 'data') -PathType Container)) { throw 'Portable profile directory missing' }
    Write-Host '[OK] Portable window, process-owned loopback and local profile'
    Write-Host 'Manual PDF editing, offline OCR, printing and installer acceptance are still required.'
} finally {
    $archive.Dispose()
    if ($null -ne $process) {
        $process.Refresh()
        if (-not $process.HasExited) {
            $process.CloseMainWindow() | Out-Null
            if (-not $process.WaitForExit(5000)) { Stop-Process -Id $process.Id -Force -ErrorAction SilentlyContinue }
        }
        $process.Dispose()
    }
    if (Test-Path -LiteralPath $temp) {
        Remove-Item -LiteralPath $temp -Recurse -Force -ErrorAction SilentlyContinue
        if (Test-Path -LiteralPath $temp) { Write-Warning "Temporary profile remains at $temp" }
    }
}

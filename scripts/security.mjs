import fs from 'node:fs';
import path from 'node:path';
const root=process.argv[2];if(!root)throw Error('Missing upstream root');
const edit=(p,fn)=>{const f=path.join(root,p),s=fs.readFileSync(f,'utf8'),n=fn(s);if(n===s)throw Error('Patch not applied: '+p);fs.writeFileSync(f,n)};
const rep=(s,a,b)=>{if(!s.includes(a))throw Error('Missing upstream anchor: '+a);return s.replaceAll(a,b)};
edit('src/lib/pdf/processors/validate-signature.ts',s=>{
 const start=s.indexOf('        const isTrustedIssuer =');
 const end=s.indexOf('      } catch {',start);
 if(start<0||end<0)throw Error('Trust anchor not found');
 s=s.slice(0,start)+`        // Conservative explicit pin: no trust inferred from a serial number,
        // issuer name or an unrelated embedded certificate.
        const der = (cert: forge.pki.Certificate) => forge.asn1.toDer(forge.pki.certificateToAsn1(cert)).getBytes();
        result.isTrusted = !result.isExpired && der(signerCert) === der(trustedCert);
`+s.slice(end);
 s=rep(s,'o1 === 0 && l1 > 0 && l2 > 0 && o2 >= l1 && o2 + l2 <= pdfBytes.length','signature.byteRange.length === 4 && signature.byteRange.every(n => Number.isSafeInteger(n) && n >= 0) && o1 === 0 && l1 > 0 && l2 > 0 && o2 > l1 && o2 + l2 <= pdfBytes.length');
 s=rep(s,'  try {\n    const verification = verifyDetachedCms(signature, pdfBytes);',`  // The omitted bytes must be exactly the hexadecimal signature contents.
  const excluded = new TextDecoder('latin1').decode(pdfBytes.subarray(l1, o2));
  if (!/^<[0-9a-fA-F]+>$/.test(excluded) || excluded.length !== signature.contents.length * 2 + 2 ||
      excluded.slice(1,-1).toLowerCase() !== Array.from(signature.contents, b => b.toString(16).padStart(2,'0')).join('')) {
    result.coverageStatus = 'unknown';
    result.errorMessage = 'Invalid signature contents gap';
    return result;
  }

  try {
    const verification = verifyDetachedCms(signature, pdfBytes);`);
 return s;
});
edit('src/components/tools/validate-signature/ValidateSignatureTool.tsx',s=>{
 s=rep(s,"import { useTranslations } from 'next-intl';","import { useTranslations, useLocale } from 'next-intl';");
 s=rep(s,"  const t = useTranslations('common');","  const t = useTranslations('common');\n  const es = useLocale().startsWith('es');");
 s=rep(s,'      <FileUploader','      <p role="note" className="rounded-lg border p-3 text-sm">{es ? "Comprobación criptográfica limitada. No se verifica la revocación, la cadena de confianza ni el carácter cualificado de la firma. La cobertura parcial indica que existen bytes posteriores a la revisión firmada." : "Limited cryptographic check. Revocation, trust chains and qualified status are not verified. Partial coverage means bytes follow the signed revision."}</p>\n      <FileUploader');
 s=rep(s,"{tTool('trustedCertDescription')}","{es ? 'Seleccione el certificado exacto del firmante obtenido de una fuente de confianza. No se valida una cadena de certificación.' : 'Select the exact signer certificate from a trusted source. Certificate chains are not validated.'}");
 s=rep(s,"r.isValid && !r.isExpired","r.isValid && !r.isExpired && r.coverageStatus === 'full'");
 s=rep(s,"let statusText = tTool('validSignature');","let statusText = es ? 'Integridad criptográfica comprobada' : 'Cryptographic integrity verified';");
 s=rep(s,"} else if (result.isSelfSigned) {","} else if (result.coverageStatus !== 'full') {\n                  statusColor = 'text-yellow-600 dark:text-yellow-400';\n                  statusText = es ? 'Revisión firmada íntegra; cobertura parcial' : 'Signed revision intact; partial coverage';\n                } else if (result.isSelfSigned) {");
 s=rep(s,"{tTool('trusted')}","{es ? 'Coincide con certificado aportado' : 'Matches supplied certificate'}");
 s=rep(s,"{tTool('notTrusted')}","{es ? 'No coincide con certificado aportado' : 'Does not match supplied certificate'}");
 s=rep(s,"Signature {index + 1}","{es ? 'Firma' : 'Signature'} {index + 1}");
 return s;
});
edit('src/components/tools/digital-sign/DigitalSignPDFTool.tsx',s=>{
 s=rep(s,"import { useTranslations } from 'next-intl';","import { useTranslations, useLocale } from 'next-intl';");
 s=rep(s,"  const t = useTranslations('common');","  const t = useTranslations('common');\n  const es = useLocale().startsWith('es');");
 // insert notice next to mode choice, not a global replacement
 const anchor="{(['file', 'remote'] as const).map(mode => (";
 s=rep(s,anchor,'{'+ '/* Remote signing uses an external provider; local file signing is distinct. */' +'}\n            '+anchor);
 s=rep(s,"{signMode === 'remote' ? (","<p role=\"note\" className=\"text-xs rounded-lg border p-3\">{es ? (signMode === 'remote' ? 'Firma remota: se conecta al proveedor externo seleccionado para autorizar y firmar el resumen criptográfico. Revise sus condiciones antes de continuar.' : 'Firma con certificado: use una copia de prueba. Una firma visible por sí sola no acredita una firma digital ni su carácter cualificado.') : (signMode === 'remote' ? 'Remote signing connects to the selected external provider.' : 'A visible mark alone does not establish a digital or qualified signature.')}</p>\n          {signMode === 'remote' ? (");
 return s;
});
edit('src/__tests__/lib/pdf/remote-sign.test.ts',s=>{
 s=rep(s,"import { signPdfRemote }","import { signPdfRemote, signPdf, parsePfxFile }");
 s=rep(s,"  it('finds no signatures on unsigned documents', async () => {",`  it('only matches the exact supplied signer certificate', async () => {
    const signed = await signSamplePdf();
    expect((await validatePdfSignatures(signed, pki.signCert))[0].isTrusted).toBe(true);
    expect((await validatePdfSignatures(signed, pki.caCert))[0].isTrusted).toBe(false);
  });
  it('does not trust another certificate with the same serial number', async () => {
    const signed = await signSamplePdf();
    const another = makePki().signCert;
    another.serialNumber = pki.signCert.serialNumber;
    expect((await validatePdfSignatures(signed, another))[0].isTrusted).toBe(false);
  });
  it('signs locally with a synthetic password-protected PKCS12', async () => {
    const password = 'synthetic-test-only';
    const p12 = forge.pkcs12.toPkcs12Asn1(pki.signKey, [pki.signCert,pki.caCert], password, {algorithm:'3des'});
    const bytes = Uint8Array.from(forge.asn1.toDer(p12).getBytes(), c => c.charCodeAt(0));
    const cert = parsePfxFile(bytes.buffer as ArrayBuffer, password);
    const signed = await signPdf(await samplePdf(), cert);
    const [result] = await validatePdfSignatures(signed,pki.signCert);
    expect(result.isValid).toBe(true);
    expect(result.coverageStatus).toBe('full');
    expect(result.isTrusted).toBe(true);
    expect(() => parsePfxFile(bytes.buffer as ArrayBuffer,'wrong-password')).toThrow();
  });

  it('finds no signatures on unsigned documents', async () => {`);
 return s;
});
console.log('PDF360 conservative signature validation overlay applied');

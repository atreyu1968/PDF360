// PDF360 for Google Drive. Only reads metadata provided by the host event.
var PDF360_ORIGIN = 'https://pdf360.redfp360.net';
var PDF360_TYPES = ['application/pdf','application/vnd.google-apps.document','application/vnd.google-apps.spreadsheet','application/vnd.google-apps.presentation'];
function selectedIds(e){
 var items=e&&e.drive&&Array.isArray(e.drive.selectedItems)?e.drive.selectedItems:[];
 var seen={};var ids=[];
 items.forEach(function(item){
  if(ids.length>=10||!item||PDF360_TYPES.indexOf(item.mimeType)<0||typeof item.id!=='string'||!/^[A-Za-z0-9_-]{1,200}$/.test(item.id)||Object.prototype.hasOwnProperty.call(seen,item.id))return;
  seen[item.id]=true;ids.push(item.id);
 });
 return ids;
}
function driveUrl(ids){
 return PDF360_ORIGIN+'/es/drive/'+(ids.length?'#state='+encodeURIComponent(JSON.stringify({action:'open',ids:ids})):'');
}
function openButton(label,url){
 return CardService.newTextButton().setText(label).setOpenLink(CardService.newOpenLink().setUrl(url).setOpenAs(CardService.OpenAs.FULL_SIZE));
}
function makeCard(ids){
 var section=CardService.newCardSection().addWidget(CardService.newTextParagraph().setText(ids.length?'Documentos compatibles seleccionados: '+ids.length+'. PDF360 solicitará autorización en su página web.':'Selecciona uno o varios PDF o documentos de Google Docs, Sheets o Slides. También puedes abrir el selector de PDF360.'));
 section.addWidget(openButton(ids.length?'Abrir selección en PDF360':'Abrir PDF360 Drive',driveUrl(ids)));
 section.addWidget(openButton('Herramientas PDF',PDF360_ORIGIN+'/es/'));
 section.addWidget(CardService.newTextParagraph().setText('Las copias editadas se guardan como archivos nuevos. Este panel no descarga documentos ni solicita acceso general a Drive.'));
 return CardService.newCardBuilder().setHeader(CardService.newCardHeader().setTitle('PDF360').setSubtitle('Gestión documental')).addSection(section).build();
}
function onDriveHomePageOpen(e){return makeCard([]);}
function onDriveItemsSelected(e){return makeCard(selectedIds(e));}

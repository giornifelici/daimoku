// Original AI-generated paintings, included as local raster assets.
const GALLERY=[
  ['sakura-rinpa','Il risveglio del Fuji','Giappone','Pittura su seta e oro'],
  ['aceri-kyoto','L’autunno di Kyoto','Giappone','Pittura Nihonga'],
  ['koi-loto','La danza delle carpe koi','Giappone','Pittura naturalistica'],
  ['neve-camelie','Silenzio d’inverno','Giappone','Arte giapponese'],
  ['bambu-ortensie','La luce tra i bambù','Giappone','Acquerello e gouache'],
  ['gru-oro','Il volo delle gru','Giappone','Pittura decorativa'],
  ['iris','L’eleganza degli iris','Botanica','Acquerello botanico'],
  ['peonie','Peonie in festa','Botanica','Pittura botanica'],
  ['glicine','Sotto il glicine','Botanica','Pittura impressionista'],
  ['magnolie','Magnolie nella notte','Botanica','Pittura botanica'],
  ['labrador','Compagni di cammino','Animali','Pittura a olio'],
  ['cigni','Armonia sul lago','Animali','Pittura naturalistica'],
  ['farfalle','Ali di primavera','Animali','Acquerello botanico'],
  ['cervo','La luce del bosco','Animali','Pittura naturalistica'],
  ['martin-pescatore','Il gioiello del fiume','Animali','Pittura naturalistica'],
  ['firenze','Firenze, luce sull’Arno','Italia','Veduta dipinta'],
  ['siena','Il cuore di Siena','Italia','Acquerello architettonico'],
  ['venezia','Riflessi veneziani','Italia','Acquerello architettonico'],
  ['roma','Roma eterna','Italia','Paesaggio a olio'],
  ['mare','Orizzonte di Toscana','Italia','Pittura mediterranea']
].map(([id,title,category,medium])=>({id:'art-'+id,title,category,medium,src:'opera-'+id+'.jpg',thumb:'opera-'+id+'-mini.jpg'}));
const GALLERY_MAP=Object.fromEntries(GALLERY.map(a=>[a.id,a]));

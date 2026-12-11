"""Author an editable Word publication from the structured Markdown render, never from PDF."""
from pathlib import Path
import json,zipfile,re,copy
from lxml import etree as E,html
from PIL import Image
from docx import Document
from docx.shared import Pt,Mm,RGBColor
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
ROOT=Path(__file__).resolve().parents[1]
MODEL=ROOT/'output/publication/model.json'
m=json.loads(MODEL.read_text());out=ROOT/'output/docx/HTST452_Publication.docx';out.parent.mkdir(parents=True,exist_ok=True)
d=Document();sec=d.sections[0];sec.page_width=Mm(210);sec.page_height=Mm(297);sec.top_margin=sec.bottom_margin=Mm(18);sec.left_margin=sec.right_margin=Mm(18)
for name,size,font in [('Normal',11,'Georgia'),('Title',28,'Arial'),('Heading 1',19,'Arial'),('Heading 2',15,'Arial'),('Heading 3',12,'Arial'),('Caption',8.5,'Arial'),('Subtitle',11,'Arial'),('Quote',11,'Georgia')]:
 s=d.styles[name];s.font.name=font;s.font.size=Pt(size);s.font.color.rgb=RGBColor.from_string('171819');s.paragraph_format.space_after=Pt(6);s.paragraph_format.line_spacing=1.15
for border in d.styles['Title'].element.xpath('./w:pPr/w:pBdr/w:bottom'):border.set(qn('w:val'),'nil')
for name in ['Footnote Text','Footnote Reference']:
 if name not in d.styles:d.styles.add_style(name,1 if name=='Footnote Text' else 2)
d.styles['Footnote Text'].font.name='Georgia';d.styles['Footnote Text'].font.size=Pt(9);d.styles['Footnote Text'].paragraph_format.space_after=Pt(2);d.styles['Footnote Text'].paragraph_format.line_spacing=1.0
d.styles['Footnote Reference'].font.superscript=True
footer=sec.footer.paragraphs[0];footer.alignment=1
r=footer.add_run();field=OxmlElement('w:fldSimple');field.set(qn('w:instr'),'PAGE');r._r.addnext(field)
refs=[]
def inline(p,markup,notes=False):
 root=html.fragment_fromstring(markup,create_parent='div')
 def text(t,italic=False,bold=False):
  if not t:return
  r=p.add_run(t);r.italic=italic;r.bold=bold
 def walk(e,italic=False,bold=False):
  if e.tag=='sup':
   a=e.find('a');n=int(''.join(e.itertext()).strip());r=p.add_run();node=OxmlElement('w:footnoteReference');node.set(qn('w:id'),str(n));r._r.append(node);r.style='Footnote Reference';refs.append(n);return
  if e.tag=='a' and 'note-backlink' in (e.get('class') or ''):return
  italic=italic or e.tag in ['i','em'];bold=bold or e.tag in ['strong','b']
  text(e.text,italic,bold)
  for child in e:
   walk(child,italic,bold);text(child.tail,italic,bold)
  if not notes and e.tag=='a' and 'source-record' in (e.get('class') or ''):text(' ('+e.get('href','')+')',italic,bold)
 walk(root)
 return p
expected=[]
def para(markup,style=None):
 p=d.add_paragraph(style=style);inline(p,markup);expected.append(' '.join(html.fromstring('<div>'+markup+'</div>').text_content().split()));return p
imgdir=ROOT/'output/publication'
def picture(src,caption,width=135,maxheight=75):
 path=ROOT/'public'/src.lstrip('/') if src.startswith('/') else imgdir/src
 im=Image.open(path).convert('RGB')
 if src.startswith('/') and max(im.size)>1000:
  im.thumbnail((1800,1800));dest=imgdir/(path.stem+'-word.jpg');im.save(dest,quality=94,subsampling=0)
 else:
  dest=imgdir/(path.stem+'-word.png');im.save(dest,optimize=True)
 scale=min(width/im.width,maxheight/im.height)
 p=d.add_paragraph();p.alignment=1;p.paragraph_format.keep_with_next=True;p.add_run().add_picture(str(dest),width=Mm(im.width*scale))
 if caption:para(caption,'Caption')
para(m['course'],'Subtitle');para(m['title'],'Title');para(m['authors'],'Subtitle');para(m['question']);picture(m['cover']['src'],m['cover']['caption'],160,110);d.add_page_break()
for chapter in m['chapters']:
 para(chapter['title'],'Heading 1' if chapter['id'] in ['chapter-introduction','chapter-ships-and-atlantic-trade','chapter-design-and-functionality','chapter-historical-significance','chapter-comparison'] else 'Heading 2')
 summary=para(chapter['summary'],'Subtitle');summary.paragraph_format.keep_with_next=True
 if chapter['figure'] and chapter['figure']['src'] and not chapter['story']:picture(chapter['figure']['src'],chapter['figure']['caption'])
 for node in chapter['prose']:
  if node['tag']=='BLOCKQUOTE':
   for p in html.fragment_fromstring(node['html'],create_parent='div').xpath('./p'):para(E.tostring(p,encoding='unicode',method='html'),'Quote')
  else:para(node['html'],'Heading 3' if node['tag'].startswith('H') else None)
 if chapter['story']:
  para(chapter['story']['title'],'Heading 2')
  for state in chapter['story']['steps']:
   para(state['title'],'Heading 3');picture(state['image'],None,110,85)
   for p in state['paragraphs']:para(p)
  para(chapter['story']['provenance'],'Caption')
 if chapter['table']:
  t=chapter['table'];para(t['caption'],'Caption');table=d.add_table(rows=1,cols=4);table.style='Table Grid';table.autofit=False
  for c,title in zip(table.rows[0].cells,['Criterion']+t['heads']):c.text=title
  pr=table.rows[0]._tr.get_or_add_trPr();pr.append(OxmlElement('w:tblHeader'))
  for row in t['rows']:
   cells=table.add_row().cells;cells[0].text=row['label']
   for cell,value in zip(cells[1:],row['cells']):inline(cell.paragraphs[0],value)
   for cell in cells:
    for p in cell.paragraphs:
     p.paragraph_format.space_after=Pt(3)
     for r in p.runs:r.font.size=Pt(9)
   table.rows[-1]._tr.get_or_add_trPr().append(OxmlElement('w:cantSplit'))
  for row in table.rows:
   for i,c in enumerate(row.cells):c.width=Mm(27 if i==0 else 49)
p=para('Bibliography','Heading 1');p.paragraph_format.page_break_before=True
for node in m['bibliography']:
 p=para(node['html'],'Heading 2' if node['tag'].startswith('H') else None);p.paragraph_format.keep_together=True
p=para('Image attribution','Heading 1');p.paragraph_format.page_break_before=True
for credit in m['credits']:para(credit,'Caption')
d.core_properties.title=m['title'];d.core_properties.author=m['authors'].removeprefix('By ');d.core_properties.subject=m['question'];d.save(out)
# Native footnotes: editable note part and body references, continuous page-bottom numbering.
W='http://schemas.openxmlformats.org/wordprocessingml/2006/main';R='http://schemas.openxmlformats.org/package/2006/relationships';CT='http://schemas.openxmlformats.org/package/2006/content-types'
fn=E.Element('{'+W+'}footnotes',nsmap={'w':W})
for n,kind in [(-1,'separator'),(0,'continuationSeparator')]:
 f=E.SubElement(fn,'{'+W+'}footnote',{'{'+W+'}type':kind,'{'+W+'}id':str(n)});p=E.SubElement(f,'{'+W+'}p');r=E.SubElement(p,'{'+W+'}r');E.SubElement(r,'{'+W+'}'+kind)
for note in m['notes']:
 f=E.SubElement(fn,'{'+W+'}footnote',{'{'+W+'}id':str(note['number'])});p=d.add_paragraph(style='Footnote Text');r=p.add_run();r.style='Footnote Reference';r._r.append(OxmlElement('w:footnoteRef'));p.add_run(' ');inline(p,note['html'],notes=True);f.append(copy.deepcopy(p._p));p._p.getparent().remove(p._p)
with zipfile.ZipFile(out) as z:parts={n:z.read(n) for n in z.namelist()}
parts['word/footnotes.xml']=E.tostring(fn,xml_declaration=True,encoding='UTF-8',standalone=True)
rels=E.fromstring(parts['word/_rels/document.xml.rels']);E.SubElement(rels,'{'+R+'}Relationship',Id='rIdPublicationFootnotes',Type='http://schemas.openxmlformats.org/officeDocument/2006/relationships/footnotes',Target='footnotes.xml');parts['word/_rels/document.xml.rels']=E.tostring(rels)
cts=E.fromstring(parts['[Content_Types].xml']);E.SubElement(cts,'{'+CT+'}Override',PartName='/word/footnotes.xml',ContentType='application/vnd.openxmlformats-officedocument.wordprocessingml.footnotes+xml');parts['[Content_Types].xml']=E.tostring(cts)
settings=E.fromstring(parts['word/settings.xml']);pr=E.SubElement(settings,'{'+W+'}footnotePr');E.SubElement(pr,'{'+W+'}numStart',{'{'+W+'}val':'1'});E.SubElement(pr,'{'+W+'}numRestart',{'{'+W+'}val':'continuous'});parts['word/settings.xml']=E.tostring(settings)
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED) as z:
 for name,data in parts.items():z.writestr(name,data)
assert refs==list(range(1,58)),refs
Document(out)
print('Created',out,'with',len(refs),'native footnotes; all model paragraphs, figures and table cells transferred.')

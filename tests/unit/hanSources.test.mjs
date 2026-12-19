import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

import { Packer } from 'docx';
import { strFromU8, unzipSync } from 'fflate';

import { createLvf } from '../../src/modules/lope-toolkit/lvf/lvfDataModel.js';
import { buildLvfDocx } from '../../src/modules/lope-toolkit/lvf/lvfExportDocx.js';

const FORMATS = [
  ['LVF Propedeuse N1.docx', 'propedeuse-n1'],
  ['LVF Hoofdfase-1 N2.docx', 'hoofdfase-1-n2'],
  ['LVF Hoofdfase-2 N3.docx', 'hoofdfase-2-n3'],
  ['LVF Hoofdfase-3 N4.docx', 'hoofdfase-3-n4'],
];

const COMMON_MARKERS = [
  'Naam Student:',
  'LVF voor klas:',
  'Datum les:',
  'Verschijningsvorm:',
  'Didactische rol:',
  'Kenmerken Verschijningsvormen',
  'Leerlijn en beweegdoel',
  'Inleiding:',
  'Kern:',
  'Afsluiting:',
  'Persoonlijk doel',
  'Verwerking feedback',
  'Weekreflectie',
  'Bronnenlijst',
];

const decodeXml = (value) => value
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"')
  .replace(/&apos;/g, "'")
  .replace(/&amp;/g, '&');

const documentText = (xml) => [...xml.matchAll(/<w:p\b[^>]*>[\s\S]*?<\/w:p>/g)]
  .map((paragraph) => [...paragraph[0].matchAll(/<w:t[^>]*>([\s\S]*?)<\/w:t>/g)]
    .map((match) => decodeXml(match[1]))
    .join(''))
  .join('\n');

const sourceText = (fileName) => {
  const zip = unzipSync(readFileSync(new URL(`../../bronnen han/${fileName}`, import.meta.url)));
  return documentText(strFromU8(zip['word/document.xml']));
};

const exportedText = async (format) => {
  const lvf = createLvf(format);
  const lesson = {
    title: 'HAN conformiteitstest',
    venueTemplateId: 'gymzaal-standard',
    venueDimensions: { width: 24, height: 14 },
    activeLineModes: [],
    lvf,
  };
  const document = await buildLvfDocx({ lesson, lvf });
  const zip = unzipSync(await Packer.toBuffer(document));
  return documentText(strFromU8(zip['word/document.xml']));
};

const markersFor = (format) => {
  const markers = [...COMMON_MARKERS];
  if (format === 'propedeuse-n1') {
    markers.push('Arrangement 1');
  } else {
    markers.push(
      'Onder gemiddelde beweger:',
      'Gemiddelde beweger:',
      'Boven gemiddelde beweger:',
      'Instructiekern',
      'Belevingskern',
    );
  }
  if (format === 'hoofdfase-2-n3' || format === 'hoofdfase-3-n4') {
    markers.push('Doelstelling doeldomein:');
  }
  if (format === 'hoofdfase-3-n4') {
    markers.push(
      'Verantwoording keuzes',
      'Verantwoording doelen:',
      'Verantwoording verschijningsvorm:',
      'Verantwoording handelen tijdens de les, pedagogisch/vakdidactisch/vakinhoudelijk:',
      'Verantwoording keuzes t.a.v. opbouw/samenhang lesonderdelen:',
    );
  }
  return markers;
};

describe('HAN source format conformance', () => {
  for (const [fileName, format] of FORMATS) {
    it(`exports the required sections for ${format}`, async () => {
      const source = sourceText(fileName);
      const exported = await exportedText(format);
      for (const marker of markersFor(format)) {
        assert.ok(source.includes(marker), `Testmarker ontbreekt in HAN-bron ${fileName}: ${marker}`);
        assert.ok(exported.includes(marker), `Export ${format} mist HAN-veld: ${marker}`);
      }
    });
  }

  it('uses only Leerlijn as the VO label in DOCX exports', async () => {
    for (const [, format] of FORMATS) {
      const exported = await exportedText(format);
      assert.ok(exported.includes('Leerlijn:'), `Export ${format} mist het VO-label`);
      assert.ok(!exported.includes('activiteitgebied'));
      assert.ok(!exported.includes('aktiviteitgebied'));
    }
  });
});

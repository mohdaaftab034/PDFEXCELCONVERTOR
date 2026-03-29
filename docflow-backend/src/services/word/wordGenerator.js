import * as docx from 'docx';

export async function generateWord(text, options = {}) {
  const doc = new docx.Document({
    creator: 'DocFlow',
    sections: [
      {
        properties: {},
        children: text.split('\n').map((line) => {
          return new docx.Paragraph({
            children: [
              new docx.TextRun({
                text: line,
                size: 24, // 12pt
              }),
            ],
          });
        }),
      },
    ],
  });

  return await docx.Packer.toBuffer(doc);
}

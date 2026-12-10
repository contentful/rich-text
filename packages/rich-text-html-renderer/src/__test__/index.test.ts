import { Block, BLOCKS, Document, INLINES, MARKS, ResourceLink } from '@contentful/rich-text-types';
import cloneDeep from 'lodash/cloneDeep';

import { documentToHtmlString, Options } from '../index';
import {
  embeddedEntryDoc,
  headingDoc,
  hrDoc,
  hyperlinkDoc,
  invalidMarksDoc,
  invalidTypeDoc,
  marksDoc,
  olDoc,
  paragraphDoc,
  tableDoc,
  quoteDoc,
  ulDoc,
  tableWithHeaderDoc,
  tableWithAssetDoc,
  tableWithSpansDoc,
  embeddedResourceDoc,
} from './documents';
import inlineEntity from './documents/inline-entity';

describe('documentToHtmlString', () => {
  it('returns empty string when given an empty document', () => {
    const document: Document = {
      nodeType: BLOCKS.DOCUMENT,
      data: {},
      content: [],
    };

    expect(documentToHtmlString(document)).toEqual('');
  });

  it('renders nodes with default node renderer', () => {
    const docs: Array<{ doc: Document; expected: string }> = [
      {
        doc: paragraphDoc,
        expected: '<p>hello world</p>',
      },
      {
        doc: headingDoc(BLOCKS.HEADING_1),
        expected: '<h1>hello world</h1>',
      },
      {
        doc: headingDoc(BLOCKS.HEADING_2),
        expected: '<h2>hello world</h2>',
      },
      {
        doc: headingDoc(BLOCKS.HEADING_3),
        expected: '<h3>hello world</h3>',
      },
      {
        doc: headingDoc(BLOCKS.HEADING_4),
        expected: '<h4>hello world</h4>',
      },
      {
        doc: headingDoc(BLOCKS.HEADING_5),
        expected: '<h5>hello world</h5>',
      },
      {
        doc: headingDoc(BLOCKS.HEADING_6),
        expected: '<h6>hello world</h6>',
      },
    ];

    docs.forEach(({ doc, expected }) => {
      expect(documentToHtmlString(doc)).toEqual(expected);
    });
  });

  it('renders marks with default mark renderer', () => {
    const docs: Array<{ doc: Document; expected: string }> = [
      {
        doc: marksDoc(MARKS.ITALIC),
        expected: '<p><i>hello world</i></p>',
      },
      {
        doc: marksDoc(MARKS.BOLD),
        expected: '<p><b>hello world</b></p>',
      },
      {
        doc: marksDoc(MARKS.UNDERLINE),
        expected: '<p><u>hello world</u></p>',
      },
      {
        doc: marksDoc(MARKS.CODE),
        expected: '<p><code>hello world</code></p>',
      },
      {
        doc: marksDoc(MARKS.SUPERSCRIPT),
        expected: '<p><sup>hello world</sup></p>',
      },
      {
        doc: marksDoc(MARKS.SUBSCRIPT),
        expected: '<p><sub>hello world</sub></p>',
      },
      {
        doc: marksDoc(MARKS.STRIKETHROUGH),
        expected: '<p><s>hello world</s></p>',
      },
      {
        doc: marksDoc(MARKS.EMPHASIS),
        expected: '<p><em>hello world</em></p>',
      },
    ];

    docs.forEach(({ doc, expected }) => {
      expect(documentToHtmlString(doc)).toEqual(expected);
    });
  });

  it('renders nodes with passed custom node renderer', () => {
    const options: Options = {
      renderNode: {
        [BLOCKS.PARAGRAPH]: (node, next) => `<p>${next(node.content)}</p>`,
      },
    };
    const document: Document = paragraphDoc;
    const expected = `<p>hello world</p>`;

    expect(documentToHtmlString(document, options)).toEqual(expected);
  });

  it('renders marks with the passed custom mark rendered', () => {
    const options: Options = {
      renderMark: {
        [MARKS.UNDERLINE]: (text) => `<u>${text}</u>`,
      },
    };
    const document: Document = marksDoc(MARKS.UNDERLINE);
    const expected = '<p><u>hello world</u></p>';

    expect(documentToHtmlString(document, options)).toEqual(expected);
  });

  it('renders escaped html', () => {
    const document: Document = {
      nodeType: BLOCKS.DOCUMENT,
      data: {},
      content: [
        {
          nodeType: BLOCKS.PARAGRAPH,
          data: {},
          content: [
            {
              nodeType: 'text',
              value: 'foo & bar',
              marks: [],
              data: {},
            },
          ],
        },
      ],
    };
    const expected = '<p>foo &amp; bar</p>';

    expect(documentToHtmlString(document)).toEqual(expected);
  });

  it('renders escaped html with marks', () => {
    const document: Document = {
      nodeType: BLOCKS.DOCUMENT,
      data: {},
      content: [
        {
          nodeType: BLOCKS.PARAGRAPH,
          data: {},
          content: [
            {
              nodeType: 'text',
              value: 'foo & bar',
              marks: [{ type: MARKS.UNDERLINE }, { type: MARKS.BOLD }],
              data: {},
            },
          ],
        },
      ],
    };
    const expected = '<p><b><u>foo &amp; bar</u></b></p>';

    expect(documentToHtmlString(document)).toEqual(expected);
  });

  it('does not render unrecognized marks', () => {
    const document: Document = invalidMarksDoc;
    const expected = '<p>Hello world!</p>';

    expect(documentToHtmlString(document)).toEqual(expected);
  });

  it('renders empty node if type is not recognized', () => {
    const document: Document = invalidTypeDoc;
    const expected = '';

    expect(documentToHtmlString(document as Document)).toEqual(expected);
  });

  it('renders default entry link block', () => {
    const entrySys = {
      sys: {
        id: '9mpxT4zsRi6Iwukey8KeM',
        link: 'Link',
        linkType: 'Entry',
      },
    };
    const document: Document = embeddedEntryDoc(entrySys);
    const expected = `<div></div>`;

    expect(documentToHtmlString(document)).toEqual(expected);
  });

  it('renders default resource link block', () => {
    const resourceLink: ResourceLink = {
      sys: {
        urn: 'crn:contentful:::content:spaces/6fqi4ljzyr0e/environments/master/entries/9mpxT4zsRi6Iwukey8KeM',
        type: 'ResourceLink',
        linkType: 'Contentful:Entry',
      },
    };
    const document: Document = embeddedResourceDoc(resourceLink);
    const expected = `<div></div>`;

    expect(documentToHtmlString(document)).toEqual(expected);
  });

  it('renders ordered lists', () => {
    const document: Document = olDoc;
    const expected = `<ol><li><p>Hello</p></li><li><p>world</p></li></ol><p></p>`;

    expect(documentToHtmlString(document)).toEqual(expected);
  });

  it('renders unordered lists', () => {
    const document: Document = ulDoc;
    const expected = `<ul><li><p>Hello</p></li><li><p>world</p></li></ul><p></p>`;

    expect(documentToHtmlString(document)).toEqual(expected);
  });

  it('renders blockquotes', () => {
    const document: Document = quoteDoc;
    const expected = `<p>hello</p><blockquote>world</blockquote>`;

    expect(documentToHtmlString(document)).toEqual(expected);
  });

  it('renders horizontal rule', () => {
    const document: Document = hrDoc;
    const expected = '<p>hello world</p><hr/><p></p>';

    expect(documentToHtmlString(document)).toEqual(expected);
  });

  it('renders tables', () => {
    const document: Document = tableDoc;
    const expected =
      '<table>' +
      '<tr><td><p>A 1</p></td><td><p>B 1</p></td></tr>' +
      '<tr><td><p>A 2</p></td><td><p>B 2</p></td></tr>' +
      '</table>';

    expect(documentToHtmlString(document)).toEqual(expected);
  });

  it('renders embedded assets inside of table cells with the default asset renderer', () => {
    const expected =
      '<table>' +
      '<tr><th><p>Photo</p></th><th><p>Caption</p></th></tr>' +
      '<tr><td><img src="https://images.ctfassets.net/space/asset.jpg" alt="A mountain at sunset" loading="lazy" /></td><td><p>Sunset</p></td></tr>' +
      '</table>';

    expect(documentToHtmlString(tableWithAssetDoc)).toEqual(expected);
  });

  it('renders embedded assets inside of table cells with a custom asset renderer', () => {
    const options: Options = {
      renderNode: {
        [BLOCKS.EMBEDDED_ASSET]: (node) => `<figure>${node.data.target.sys.id}</figure>`,
      },
    };
    const expected =
      '<table>' +
      '<tr><th><p>Photo</p></th><th><p>Caption</p></th></tr>' +
      '<tr><td><figure>asset-id</figure></td><td><p>Sunset</p></td></tr>' +
      '</table>';

    expect(documentToHtmlString(tableWithAssetDoc, options)).toEqual(expected);
  });

  it('renders tables with header', () => {
    const expected =
      '<table>' +
      '<tr><th><p>A 1</p></th><th><p>B 1</p></th></tr>' +
      '<tr><td><p>A 2</p></td><td><p>B 2</p></td></tr>' +
      '</table>';

    expect(documentToHtmlString(tableWithHeaderDoc)).toEqual(expected);
  });

  it('renders colspan and rowspan on table cells and header cells', () => {
    const expected =
      '<table>' +
      '<tr><th colspan="2"><p>H 1</p></th><th rowspan="2"><p>H 2</p></th></tr>' +
      '<tr><th><p>H 3</p></th><th><p>H 4</p></th></tr>' +
      '<tr><td rowspan="2"><p>A</p></td><td colspan="2"><p>B</p></td></tr>' +
      '<tr><td><p>C</p></td><td><p>D</p></td></tr>' +
      '<tr><td colspan="2" rowspan="2"><p>E</p></td><td><p>F</p></td></tr>' +
      '<tr><td><p>G</p></td></tr>' +
      '</table>';

    expect(documentToHtmlString(tableWithSpansDoc)).toEqual(expected);
  });

  it.each([
    ['an attribute-breaking string', '2" onclick="x'],
    ['a numeric string', '2'],
    ['zero', 0],
    ['a negative number', -1],
    ['a non-integer', 1.5],
    ['NaN', NaN],
    ['Infinity', Infinity],
    ['null', null],
    ['an object', { toString: () => '2" onclick="x' }],
  ])('does not emit colspan or rowspan when the value is %s', (_, value) => {
    const document: Document = cloneDeep(tableDoc);
    const row = document.content[0].content[0] as Block;
    (row.content[0] as Block).data = { colspan: value, rowspan: value };
    (row.content[1] as Block).data = { colspan: value };

    expect(documentToHtmlString(document)).toEqual(documentToHtmlString(tableDoc));
    expect(documentToHtmlString(document)).not.toMatch(/colspan|rowspan|onclick/);
  });

  it('does not crash with inline elements (e.g. hyperlink)', () => {
    const document: Document = hyperlinkDoc;

    expect(documentToHtmlString(document)).toBeTruthy();
  });

  it('renders hyperlink', () => {
    const document: Document = hyperlinkDoc;
    const expected = '<p>Some text <a href="https://url.org">link</a> text.</p>';

    expect(documentToHtmlString(document)).toEqual(expected);
  });

  it('renders hyperlink without allowing html injection via `data.uri`', () => {
    const document: Document = cloneDeep(hyperlinkDoc);
    (document.content[0].content[1] as Block).data.uri = '">no html injection!<a href="';
    const expected =
      '<p>Some text <a href="&quot;>no html injection!<a href=&quot;">link</a> text.</p>';

    expect(documentToHtmlString(document)).toEqual(expected);
  });

  it('renders hyperlink without invalid non-string `data.uri` values', () => {
    const document: Document = cloneDeep(hyperlinkDoc);
    (document.content[0].content[1] as Block).data.uri = 42;
    const expected = '<p>Some text <a href="">link</a> text.</p>';

    expect(documentToHtmlString(document)).toEqual(expected);
  });

  it(`renders asset hyperlink`, () => {
    const asset = {
      target: {
        sys: {
          id: '9mpxT4zsRi6Iwukey8KeM',
          type: 'Link',
          linkType: 'Asset',
        },
      },
    };
    const document: Document = inlineEntity(asset, INLINES.ASSET_HYPERLINK);
    const expected = `<p><span>type: ${INLINES.ASSET_HYPERLINK} id: ${asset.target.sys.id}</span></p>`;

    expect(documentToHtmlString(document)).toEqual(expected);
  });

  it('renders embedded asset image with escaped url and description', () => {
    const document: Document = {
      nodeType: BLOCKS.DOCUMENT,
      data: {},
      content: [
        {
          nodeType: BLOCKS.EMBEDDED_ASSET,
          content: [],
          data: {
            target: {
              fields: {
                file: { url: '//images.ctfassets.net/space/asset.jpg' },
                description: 'A mountain at sunset',
              },
            },
          },
        },
      ],
    };
    const expected =
      '<img src="https://images.ctfassets.net/space/asset.jpg" alt="A mountain at sunset" loading="lazy" />';

    expect(documentToHtmlString(document)).toEqual(expected);
  });

  it('renders embedded asset image url with escaped query param ampersands', () => {
    const document: Document = {
      nodeType: BLOCKS.DOCUMENT,
      data: {},
      content: [
        {
          nodeType: BLOCKS.EMBEDDED_ASSET,
          content: [],
          data: {
            target: {
              fields: {
                file: { url: '//images.ctfassets.net/space/asset.jpg?a=1&b=2' },
                description: 'A mountain at sunset',
              },
            },
          },
        },
      ],
    };
    const expected =
      '<img src="https://images.ctfassets.net/space/asset.jpg?a=1&amp;b=2" alt="A mountain at sunset" loading="lazy" />';

    expect(documentToHtmlString(document)).toEqual(expected);
  });

  it('renders embedded asset image without allowing html injection via url or description', () => {
    const document: Document = {
      nodeType: BLOCKS.DOCUMENT,
      data: {},
      content: [
        {
          nodeType: BLOCKS.EMBEDDED_ASSET,
          content: [],
          data: {
            target: {
              fields: {
                file: { url: '"><script>alert(1)</script>' },
                description: '"><script>alert(2)</script>',
              },
            },
          },
        },
      ],
    };
    const expected =
      '<img src="&quot;&gt;&lt;script&gt;alert(1)&lt;/script&gt;" alt="&quot;&gt;&lt;script&gt;alert(2)&lt;/script&gt;" loading="lazy" />';

    expect(documentToHtmlString(document)).toEqual(expected);
  });

  it('renders entry hyperlink', () => {
    const entry = {
      target: {
        sys: {
          id: '9mpxT4zsRi6Iwukey8KeM',
          type: 'Link',
          linkType: 'Entry',
        },
      },
    };
    const document: Document = inlineEntity(entry, INLINES.ENTRY_HYPERLINK);
    const expected = `<p><span>type: ${INLINES.ENTRY_HYPERLINK} id: ${entry.target.sys.id}</span></p>`;

    expect(documentToHtmlString(document)).toEqual(expected);
  });

  it('renders resource hyperlink', () => {
    const entry = {
      target: {
        sys: {
          urn: 'crn:contentful:::content:spaces/6fqi4ljzyr0e/environments/master/entries/9mpxT4zsRi6Iwukey8KeM',
          type: 'ResourceLink',
          linkType: 'Contentful:Entry',
        },
      },
    };
    const document: Document = inlineEntity(entry, INLINES.RESOURCE_HYPERLINK);
    const expected = `<p><span>type: ${INLINES.RESOURCE_HYPERLINK} urn: ${entry.target.sys.urn}</span></p>`;

    expect(documentToHtmlString(document)).toEqual(expected);
  });

  it('renders embedded entry', () => {
    const entry = {
      target: {
        sys: {
          id: '9mpxT4zsRi6Iwukey8KeM',
          type: 'Link',
          linkType: 'Entry',
        },
      },
    };
    const document: Document = inlineEntity(entry, INLINES.EMBEDDED_ENTRY);
    const expected = `<p><span>type: ${INLINES.EMBEDDED_ENTRY} id: ${entry.target.sys.id}</span></p>`;

    expect(documentToHtmlString(document)).toEqual(expected);
  });

  it('renders embedded resource', () => {
    const entry = {
      target: {
        sys: {
          urn: 'crn:contentful:::content:spaces/6fqi4ljzyr0e/environments/master/entries/9mpxT4zsRi6Iwukey8KeM',
          type: 'Link',
          linkType: 'Contentful:Entry',
        },
      },
    };
    const document: Document = inlineEntity(entry, INLINES.EMBEDDED_RESOURCE);
    const expected = `<p><span>type: ${INLINES.EMBEDDED_RESOURCE} urn: ${entry.target.sys.urn}</span></p>`;

    expect(documentToHtmlString(document)).toEqual(expected);
  });

  it('does not crash with empty documents', () => {
    expect(documentToHtmlString({} as Document)).toEqual('');
  });

  it('does not crash with undefined documents', () => {
    expect(documentToHtmlString(undefined as Document)).toEqual('');
  });

  it('preserves whitespace with preserveWhitespace option', () => {
    const document: Document = {
      nodeType: BLOCKS.DOCUMENT,
      data: {},
      content: [
        {
          nodeType: BLOCKS.PARAGRAPH,
          data: {},
          content: [
            {
              nodeType: 'text',
              value: 'hello    world',
              marks: [],
              data: {},
            },
          ],
        },
      ],
    };
    const options: Options = {
      preserveWhitespace: true,
    };
    const expected = '<p>hello&nbsp;&nbsp;&nbsp;&nbsp;world</p>';

    expect(documentToHtmlString(document, options)).toEqual(expected);
  });

  it('preserves line breaks with preserveWhitespace option', () => {
    const document: Document = {
      nodeType: BLOCKS.DOCUMENT,
      data: {},
      content: [
        {
          nodeType: BLOCKS.PARAGRAPH,
          data: {},
          content: [
            {
              nodeType: 'text',
              value: 'hello\nworld',
              marks: [],
              data: {},
            },
          ],
        },
      ],
    };
    const options: Options = {
      preserveWhitespace: true,
    };
    const expected = '<p>hello<br/>world</p>';

    expect(documentToHtmlString(document, options)).toEqual(expected);
  });

  it('preserves both spaces and line breaks with preserveWhitespace option', () => {
    const document: Document = {
      nodeType: BLOCKS.DOCUMENT,
      data: {},
      content: [
        {
          nodeType: BLOCKS.PARAGRAPH,
          data: {},
          content: [
            {
              nodeType: 'text',
              value: 'hello   \n  world',
              marks: [],
              data: {},
            },
          ],
        },
      ],
    };
    const options: Options = {
      preserveWhitespace: true,
    };
    const expected = '<p>hello&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;world</p>';

    expect(documentToHtmlString(document, options)).toEqual(expected);
  });
});

describe('stripEmptyTrailingParagraph', () => {
  it('strips empty trailing paragraph when enabled', () => {
    const document: Document = {
      nodeType: BLOCKS.DOCUMENT,
      data: {},
      content: [
        {
          nodeType: BLOCKS.PARAGRAPH,
          data: {},
          content: [
            {
              nodeType: 'text',
              value: 'Hello world',
              marks: [],
              data: {},
            },
          ],
        },
        {
          nodeType: BLOCKS.PARAGRAPH,
          data: {},
          content: [
            {
              nodeType: 'text',
              value: '',
              marks: [],
              data: {},
            },
          ],
        },
      ],
    };

    const options: Options = {
      stripEmptyTrailingParagraph: true,
    };

    const result = documentToHtmlString(document, options);
    expect(result).toEqual('<p>Hello world</p>');
  });

  it('does not strip empty trailing paragraph when disabled', () => {
    const document: Document = {
      nodeType: BLOCKS.DOCUMENT,
      data: {},
      content: [
        {
          nodeType: BLOCKS.PARAGRAPH,
          data: {},
          content: [
            {
              nodeType: 'text',
              value: 'Hello world',
              marks: [],
              data: {},
            },
          ],
        },
        {
          nodeType: BLOCKS.PARAGRAPH,
          data: {},
          content: [
            {
              nodeType: 'text',
              value: '',
              marks: [],
              data: {},
            },
          ],
        },
      ],
    };

    const options: Options = {
      stripEmptyTrailingParagraph: false,
    };

    const result = documentToHtmlString(document, options);
    expect(result).toEqual('<p>Hello world</p><p></p>');
  });

  it('does not strip empty trailing paragraph when it is the only child', () => {
    const document: Document = {
      nodeType: BLOCKS.DOCUMENT,
      data: {},
      content: [
        {
          nodeType: BLOCKS.PARAGRAPH,
          data: {},
          content: [
            {
              nodeType: 'text',
              value: '',
              marks: [],
              data: {},
            },
          ],
        },
      ],
    };

    const options: Options = {
      stripEmptyTrailingParagraph: true,
    };

    const result = documentToHtmlString(document, options);
    expect(result).toEqual('<p></p>');
  });

  it('does not strip non-empty trailing paragraph', () => {
    const document: Document = {
      nodeType: BLOCKS.DOCUMENT,
      data: {},
      content: [
        {
          nodeType: BLOCKS.PARAGRAPH,
          data: {},
          content: [
            {
              nodeType: 'text',
              value: 'Hello world',
              marks: [],
              data: {},
            },
          ],
        },
        {
          nodeType: BLOCKS.PARAGRAPH,
          data: {},
          content: [
            {
              nodeType: 'text',
              value: 'Not empty',
              marks: [],
              data: {},
            },
          ],
        },
      ],
    };

    const options: Options = {
      stripEmptyTrailingParagraph: true,
    };

    const result = documentToHtmlString(document, options);
    expect(result).toEqual('<p>Hello world</p><p>Not empty</p>');
  });

  it('does not strip trailing paragraph with multiple text nodes', () => {
    const document: Document = {
      nodeType: BLOCKS.DOCUMENT,
      data: {},
      content: [
        {
          nodeType: BLOCKS.PARAGRAPH,
          data: {},
          content: [
            {
              nodeType: 'text',
              value: 'Hello world',
              marks: [],
              data: {},
            },
          ],
        },
        {
          nodeType: BLOCKS.PARAGRAPH,
          data: {},
          content: [
            {
              nodeType: 'text',
              value: '',
              marks: [],
              data: {},
            },
            {
              nodeType: 'text',
              value: '',
              marks: [],
              data: {},
            },
          ],
        },
      ],
    };

    const options: Options = {
      stripEmptyTrailingParagraph: true,
    };

    const result = documentToHtmlString(document, options);
    expect(result).toEqual('<p>Hello world</p><p></p>');
  });

  it('does not strip trailing non-paragraph node', () => {
    const document: Document = {
      nodeType: BLOCKS.DOCUMENT,
      data: {},
      content: [
        {
          nodeType: BLOCKS.PARAGRAPH,
          data: {},
          content: [
            {
              nodeType: 'text',
              value: 'Hello world',
              marks: [],
              data: {},
            },
          ],
        },
        {
          nodeType: BLOCKS.HEADING_1,
          data: {},
          content: [
            {
              nodeType: 'text',
              value: '',
              marks: [],
              data: {},
            },
          ],
        },
      ],
    };

    const options: Options = {
      stripEmptyTrailingParagraph: true,
    };

    const result = documentToHtmlString(document, options);
    expect(result).toEqual('<p>Hello world</p><h1></h1>');
  });
});

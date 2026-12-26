const clean = require("sanitize-html");

// Only the formatting used by the news editor. No arbitrary CSS, resource
// URLs in styles, user-controlled classes, scripts or embedded documents.
const color = [
  /^#(?:[a-f\d]{3}|[a-f\d]{6})$/i,
  /^rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)$/i,
];
const width = [/^(?:[1-9]\d?|100)%$/, /^\d{1,4}px$/];
const block = ["p", "h1", "h2", "h3", "h4", "h5", "h6"];
const options = {
  allowedTags: [
    ...block,
    "br",
    "div",
    "span",
    "strong",
    "em",
    "b",
    "i",
    "u",
    "s",
    "strike",
    "del",
    "sub",
    "sup",
    "hr",
    "blockquote",
    "pre",
    "code",
    "a",
    "ul",
    "ol",
    "li",
    "img",
    "figure",
    "figcaption",
    "mark",
    "table",
    "colgroup",
    "col",
    "thead",
    "tbody",
    "tfoot",
    "tr",
    "th",
    "td",
    "caption",
  ],
  allowedAttributes: {
    ...Object.fromEntries(block.map((tag) => [tag, ["style", "data-indent"]])),
    a: ["href", "title"],
    ol: ["start"],
    img: [
      "src",
      "alt",
      "title",
      "width",
      "height",
      "data-align",
      "data-caption",
    ],
    span: ["style", "data-photo", "data-align", "data-caption"],
    col: ["style"],
    td: ["colspan", "rowspan", "colwidth", "data-colwidth", "style"],
    th: ["colspan", "rowspan", "colwidth", "data-colwidth", "style"],
  },
  allowedStyles: {
    ...Object.fromEntries(
      block.map((tag) => [
        tag,
        {
          "text-align": [/^(left|center|right|justify)$/],
          "line-height": [/^(1|1[.]15|1[.]5|1[.]75|2)$/],
          "margin-bottom": [/^(0|8|16|24|32)px$/],
        },
      ]),
    ),
    span: {
      color,
      "background-color": color,
      width,
      "font-family": [
        /^["']?(Arial|Times New Roman|Georgia|Verdana|Tahoma|Roboto|Courier New)["']?$/i,
      ],
      "font-size": [/^(?:[89]|[1-6]\d|7[0-2])px$/],
    },
    td: { "background-color": color },
    th: { "background-color": color },
    col: { width, "min-width": width },
  },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowedSchemesByTag: { img: ["http", "https"] },
  allowProtocolRelative: false,
  nonTextTags: [
    "script",
    "style",
    "textarea",
    "option",
    "noscript",
    "svg",
    "math",
    "iframe",
    "object",
    "embed",
    "template",
  ],
  transformTags: {
    "*": (tagName, attribs) => {
      for (const key of [
        "width",
        "height",
        "rowspan",
        "colspan",
        "data-indent",
      ]) {
        if (key in attribs && !/^\d{1,4}%?$/.test(attribs[key]))
          delete attribs[key];
      }
      for (const key of ["colwidth", "data-colwidth"]) {
        if (key in attribs && !/^\d{1,4}(,\d{1,4}){0,49}$/.test(attribs[key]))
          delete attribs[key];
      }
      if (
        attribs["data-align"] &&
        !/^(left|right|center|row)$/.test(attribs["data-align"])
      )
        delete attribs["data-align"];
      return { tagName, attribs };
    },
  },
};
const sanitizeHtml = (value) =>
  typeof value === "string" ? clean(value, options) : value;
function safeNews(item) {
  const obj = item.toObject ? item.toObject() : { ...item };
  if ("content" in obj) obj.content = sanitizeHtml(obj.content);
  return obj;
}
module.exports = { sanitizeHtml, safeNews };

const { test } = require("node:test");
const assert = require("node:assert/strict");
const { sanitizeHtml } = require("../utils/sanitizeHtml");

test("typed news formatting survives repeated reads without enabling arbitrary styles", () => {
  const html = sanitizeHtml(
    '<p style="text-align:justify; line-height:1.5;position:fixed" data-indent="1"><span style="font-family:Times New Roman;font-size:18px;color:rgb(23, 42, 80);background-image:url(foo)">Tin</span></p><table><tr><td colspan="2" style="background-color:#cccccc">A</td></tr></table>',
  );
  for (const fragment of [
    "text-align:justify",
    "line-height:1.5",
    "font-family:Times New Roman",
    "font-size:18px",
    "rgb(23, 42, 80)",
    'colspan="2"',
    "background-color:#cccccc",
  ])
    assert.ok(html.includes(fragment), html);
  assert.doesNotMatch(html, /position|url\(/);
  assert.equal(sanitizeHtml(html), html);
});
test("legacy uploads and captions remain safe", () => {
  const html = sanitizeHtml(
    '<img src="/uploads/images/old.jpg" width="50%" onerror="bad()"><a href="javascript:void(0)">link</a><img src="data:text/html,hello"><iframe src="test"></iframe><svg onload="bad()"></svg>',
  );
  assert.match(html, /src="\/uploads\/images\/old.jpg" width="50%"/);
  assert.doesNotMatch(html, /onerror|onload|javascript:|data:|iframe|svg/);
});

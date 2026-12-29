---
'@subfloor/core': patch
---

In Safari's engine, focus goes back to the button that opened a dialog also while the page is still loading a stylesheet (SUB-134). It was sometimes lost there on the first opening, and so was focus that `returnFocus` or an `sf:closed` listener moved. An ejected dialog needs ejecting again.

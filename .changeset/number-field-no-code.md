---
'@subfloor/core': patch
'@subfloor/react': patch
---

An iPhone no longer takes a NumberField for a verification code field (SUB-133). Safari does that for a text field whose `pattern` allows digits but no letters, and its keyboard then offered a saved code as the number. The script now takes the kit's `pattern` off when it starts, and checks the text itself as before; without JavaScript the `pattern` still stops text that is not a number. If your project removed the `pattern` itself, drop that. An ejected NumberField needs ejecting again.

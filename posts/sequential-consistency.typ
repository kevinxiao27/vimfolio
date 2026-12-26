// typst compile sequential-consistency.typ sequential-consistency.svg
#set page(width: 260pt, height: auto, margin: (x: 2pt, top: 2pt, bottom: 5pt), fill: none)
#set text(size: 11pt, fill: rgb("#1f1f1d"))
#let W(v) = $W(X, #v)$
#let R(v) = $R(X, #v)$

#figure(
  gap: 1em,
  table(
    columns: 3,
    align: left,
    stroke: none,
    inset: (x: 12pt, y: 5pt),
    table.hline(),
    $P_1$, W(1), [],
    $P_2$, W(2), [],
    $P_3$, R(1), R(2),
    $P_4$, R(2), R(1),
    table.hline(),
  ),
  caption: [
    #W($v$) writes $v$ to $X$; #R($v$) reads $X$ and gets $v$.
    Let $A$ be $P_1$'s #W(1) and $B$ be $P_2$'s #W(2).
    $P_3$ reads 1 then 2, so #box($A -> B$).
    $P_4$ reads 2 then 1, so #box($B -> A$).
    It is impossible to satisfy both.
  ],
)

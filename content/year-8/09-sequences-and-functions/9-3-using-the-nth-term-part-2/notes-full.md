## Getting started

Salma is tiling a mosaic for the school art wall. Pattern $n$ is an $n$ by $n$ square of tiles
with two extra tiles at each corner: $9$, $12$, $17$, $24$, ... tiles. The differences are $3$,
$5$, $7$, ...: not the same, so the sequence is not linear and part 1's method does not work. In
this lesson you learn to find and use nth terms such as $n^2 + 8$.

Warm up first.

1. Work out $7^2 + 8$.
2. What are the differences between $1$, $4$, $9$, $16$, $25$?
3. Find $n$ if $n^2 = 81$ and $n$ is a positive whole number.

**Answers**

1. $49 + 8 = 57$ (pattern $7$ uses $57$ tiles).
2. $3$, $5$, $7$, $9$: they go up by $2$.
3. $n = 9$, because $9 \times 9 = 81$.

## Key words

- **First differences** — the differences between consecutive terms of a sequence.
- **Second differences** — the differences between consecutive first differences.
- **Linear sequence** — a sequence whose first differences are all the same.
- **Quadratic sequence** — a sequence whose second differences are all the same (and not zero). Its $n$th term has $n^2$ as the highest power of $n$, such as $n^2 + 8$ or $2n^2$.
- **Square numbers** — $1$, $4$, $9$, $16$, ...: the sequence with $n$th term $n^2$.
- **Cube numbers** — $1$, $8$, $27$, $64$, ...: the sequence with $n$th term $n^3$.

## The idea

### 1. First and second differences

Write the differences between consecutive terms under the sequence: these are the **first
differences**. Then write the differences between those: the **second differences**.

- $9$, $12$, $17$, $24$, $33$: first differences $3$, $5$, $7$, $9$; second differences $2$, $2$, $2$.
- $7$, $10$, $13$, $16$: first differences $3$, $3$, $3$. The sequence is linear.

![Square arrays of 1, 4, 9 and 16 dots show n squared, with first differences 3, 5 and 7 and second differences 2. Below, n squared plus 2 gives 3, 6, 11, 18 and 2n squared gives 2, 8, 18, 32.](diagrams/square-sequences.png)

### 2. Linear, quadratic or neither

- First differences all the same: **linear**.
- First differences change, second differences all the same: **quadratic**.
- Second differences not all the same either: **neither**.

Examples: $2$, $6$, $12$, $20$ has first differences $4$, $6$, $8$ and second differences $2$,
$2$: quadratic. $3$, $6$, $12$, $24$ doubles each time: first differences $3$, $6$, $12$, second
differences $3$, $6$: neither. Halving sequences such as $80$, $40$, $20$, $10$ are neither too.

### 3. Using a non-linear $n$th term

Substitute the position for $n$, as before. Square or cube first, then add, subtract or multiply.

- $n^2 - 3$: $1 - 3 = -2$, $4 - 3 = 1$, $9 - 3 = 6$, and the $10$th term is $100 - 3 = 97$.
- $2n^2$: square first, then double: $2$, $8$, $18$, $32$, ... ($2n^2$ is not $(2n)^2$.)
- $n^3$: the cube numbers $1$, $8$, $27$, $64$, ...; the $5$th term is $5^3 = 125$.
- $\dfrac{n}{5}$: $\frac{1}{5}$, $\frac{2}{5}$, $\frac{3}{5}$, ... The $12$th term is $\frac{12}{5}$, an improper fraction, or $2\frac{2}{5}$ as a mixed number. The $10$th term is $\frac{10}{5} = 2$, a whole number.

### 4. Finding an $n$th term $n^2 + c$

When the second differences are all $2$, compare the terms with the square numbers.

1. Write the square numbers $1$, $4$, $9$, $16$, ... under the terms.
2. Find how much more (or less) each term is.
3. If it is the same number every time, the $n$th term is $n^2$ plus (or minus) that number.

For $9$, $12$, $17$, $24$: each term is $8$ more than $n^2$, so the $n$th term is $n^2 + 8$. For
$-3$, $0$, $5$, $12$: each term is $4$ less, so the $n$th term is $n^2 - 4$.

You can also see at once when a rule is wrong: $n^2 + 9$ cannot be the $n$th term of
$9$, $12$, $17$, ... because its first term is $1 + 9 = 10$.

### 5. Is a number a term?

Set the $n$th term equal to the number and solve. The position $n$ must be a positive whole
number.

- Is $108$ a term of $n^2 + 8$? $n^2 = 100$, so $n = 10$. Yes: the $10$th term.
- Is $60$ a term of $n^2 + 8$? $n^2 = 52$, and $\sqrt{52} = 7.2...$ is not a whole number. No: $60$ lies between the $7$th term, $57$, and the $8$th term, $72$.
- Is $1000$ a term of $n^3$? $10^3 = 1000$, so yes: the $10$th term.

Listing the terms works too, but it is slow: you stop when you reach the number or pass it.

### 6. Comparing terms of different sequences

Work out each term from its own $n$th term, then compare. The $8$th term of $n^2 - 20$ is
$64 - 20 = 44$; the $15$th term of $3n$ is $45$. So the second is greater, by $1$. With
fractions: the $9$th term of $\frac{n}{4}$ is $2\frac{1}{4}$ and the $11$th term of
$\frac{n}{5}$ is $2\frac{1}{5}$, so the first is greater.

## Worked examples

### Example 1

**Question:** Find the first and second differences of $5$, $8$, $14$, $23$, $35$. Is the
sequence linear, quadratic or neither?

**Method:** First differences: $3$, $6$, $9$, $12$. Second differences: $3$, $3$, $3$.

**Answer:** The second differences are all the same, so it is quadratic.

### Example 2

**Question:** The $n$th term of a sequence is $n^2 - 7$. Find the first three terms and the
$20$th term.

**Method:** $1 - 7 = -6$, $4 - 7 = -3$, $9 - 7 = 2$, and $20^2 - 7 = 400 - 7 = 393$.

**Answer:** $-6$, $-3$, $2$, and the $20$th term is $393$.

### Example 3

**Question:** Find the $n$th term of $14$, $17$, $22$, $29$, $38$, ...

**Method:** First differences $3$, $5$, $7$, $9$; second differences all $2$. Compare with
$n^2$: $1$, $4$, $9$, $16$, $25$. Each term is $13$ more.

**Answer:** $n^2 + 13$

### Example 4

**Question:** The $n$th term of a sequence is $\dfrac{n}{6}$. Find the $8$th and the $18$th
terms.

**Method:** $\frac{8}{6} = \frac{4}{3} = 1\frac{1}{3}$ and $\frac{18}{6} = 3$.

**Answer:** $1\frac{1}{3}$ (or $\frac{4}{3}$) and $3$.

### Example 5

**Question:** Is $186$ a term of the sequence with $n$th term $n^2 - 10$? Is $250$?

**Method:** $n^2 - 10 = 186$ gives $n^2 = 196$, so $n = 14$. $n^2 - 10 = 250$ gives
$n^2 = 260$, and $\sqrt{260} = 16.1...$ is not a whole number.

**Answer:** $186$ is the $14$th term. $250$ is not a term.

### Example 6

**Question:** Card A is the $6$th term of $n^3$. Card B is the $15$th term of $n^2 - 10$.
Which is greater?

**Method:** A: $6^3 = 216$. B: $15^2 - 10 = 225 - 10 = 215$.

**Answer:** A is greater, by $1$.

## Common mistakes

1. **Using the first term as the number added.** For $9$, $12$, $17$, ... the $n$th term is
   not $n^2 + 9$ (that starts at $10$). Compare with $1$, $4$, $9$: it is $n^2 + 8$.
2. **Squaring after multiplying.** $2n^2$ means square $n$, then double: for $n = 3$ it is
   $18$, not $(2 \times 3)^2 = 36$.
3. **Stopping at the first differences.** Changing first differences do not tell you the
   sequence is quadratic; check that the second differences are all the same.
4. **Accepting any square root.** For $n^2 + 8 = 60$, $n = 7.2...$ is not a position, so $60$
   is not a term.

## Check yourself

1. Find the second differences of $6$, $10$, $16$, $24$, $34$.
2. Find the $7$th term of $n^2 - 9$.
3. Find the $n$th term of $16$, $19$, $24$, $31$, $40$, ...
4. Is $2$, $6$, $18$, $54$ linear, quadratic or neither?
5. Is $175$ a term of $n^2 + 6$?

**Answers**

1. First differences $4$, $6$, $8$, $10$; second differences $2$, $2$, $2$.
2. $49 - 9 = 40$
3. Each term is $15$ more than $n^2$: $n^2 + 15$.
4. First differences $4$, $12$, $36$; second differences $8$, $24$: neither.
5. $n^2 = 169$, so $n = 13$: yes, the $13$th term.

## Summary

- First differences are between terms; second differences are between first differences.
- First differences all the same: linear. Second differences all the same: quadratic. Otherwise:
  neither.
- A quadratic sequence has $n^2$ as the highest power of $n$ in its $n$th term.
- For $n^2 + c$, compare the terms with the square numbers $1$, $4$, $9$, $16$, ...
- $n^3$ gives the cube numbers; $\frac{n}{k}$ gives fractions, written as improper fractions or
  mixed numbers.
- A number is a term only when $n$ comes out as a positive whole number.

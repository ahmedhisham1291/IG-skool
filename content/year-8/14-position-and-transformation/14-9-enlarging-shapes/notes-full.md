## Getting started

Yara is painting a banner for her class football team before sports day. Her team's flag is three
squares long in her notebook, and on the banner it must be exactly three times as big, in exactly
the right place. Her brother Sherif says, "Just add three to every side." His flag comes out the
wrong shape. Today we learn how to make an exact bigger (or smaller) copy in the right place, and
how to describe it. Warm up first.

1. Write the coordinates of the point $3$ right and $2$ up from $(1, 1)$.
2. Work out $\frac{1}{2}$ of $10$.
3. A rectangle is $4$ cm by $3$ cm. Find its perimeter and its area.
4. Work out $3^2$.

**Answers**

1. $(4, 3)$
2. $5$
3. Perimeter $14$ cm, area $12$ cm$^2$
4. $9$

## Key words

- **Enlargement** — a transformation that changes the size of a shape but not its shape: every
  length is multiplied by the same number.
- **Object** — the shape before the transformation.
- **Image** — the shape after the transformation. Its vertices are written with a dash: $A^{\prime}$ is
  the image of $A$ and is read "A dash".
- **Scale factor** — the number every length is multiplied by. We often call it $k$.
- **Centre of enlargement** — the fixed point the shape is enlarged from. Every distance from the
  centre is multiplied by the scale factor.
- **Ray** — a straight line that starts at a point and goes on in one direction.
- **Corresponding** — in the matching position: $A$ and $A^{\prime}$ are corresponding vertices, and $AB$
  and $A^{\prime}B^{\prime}$ are corresponding sides.
- **Similar** — the same shape, but maybe a different size. An object and its image are similar.

## The idea

### 1. Enlarging from a centre

To enlarge a shape you need two things: a **scale factor** and a **centre of enlargement**.

1. Draw a ray from the centre through each vertex of the object.
2. Count the moves from the centre to the vertex and multiply them by the scale factor.
3. Make the new moves from the centre. That point is the image vertex, on the same ray.
4. Join the image vertices.

![A grid with centre O at 1, 1 and triangle P 2, 2, Q 3, 2, R 2, 3. Dashed rays from O pass through each vertex to the image P dash 3, 3, Q dash 5, 3 and R dash 3, 5, twice as far from O.](diagrams/rays-from-centre.png)

In the picture the centre is $O(1, 1)$ and the scale factor is $2$.
From $O$ to $Q(3, 2)$ is $2$ right and $1$ up. Twice that is $4$ right and $2$ up, so
$Q^{\prime}$ is at $(5, 3)$. In the same way $P^{\prime}$ is $(3, 3)$ and $R^{\prime}$ is $(3, 5)$.
Each image vertex is twice as far from $O$ as its object vertex, on the same ray.

### 2. Lengths multiply, angles stay the same

In an enlargement with scale factor $k$:

- every length of the image is $k$ times the corresponding length of the object;
- every angle stays the same;
- corresponding sides are parallel.

So the object and its image are **similar**: the same shape, a different size.

![Centre O at 0, 0. Right-angled triangle A 2, 1, B 4, 1, C 2, 2 has sides 2 and 1. Its image with scale factor 2, A dash 4, 2, B dash 8, 2, C dash 4, 4, has sides 4 and 2 and the same right angle.](diagrams/lengths-and-angles.png)

The scale factor is found from any pair of corresponding sides:

$$\text{scale factor} = \frac{\text{length on the image}}{\text{length on the object}}$$

### 3. Describing an enlargement fully

To describe an enlargement fully, write the word **enlargement**, the **scale factor** and the
**centre**, for example "an enlargement with scale factor $2$, centre $(2, 1)$".

To find the centre from an object and its image, draw a straight line through each pair of
corresponding vertices, from the image vertex through the object vertex and on. The lines all
meet at the centre of enlargement.

![A grid with triangle 4, 3; 6, 3; 4, 4 and its image 6, 5; 10, 5; 6, 7. Dashed lines through each pair of corresponding vertices meet at the centre 2, 1. The sides 2 and 4 give scale factor 2.](diagrams/find-the-centre.png)

Here the bottom side is $2$ long on the object and $4$ long on the image, so the scale factor is
$4 \div 2 = 2$. The three lines meet at $(2, 1)$.

### 4. Scale factors smaller than one

A scale factor between $0$ and $1$ makes the image **smaller**. It is still called an
enlargement. With scale factor $\frac{1}{2}$ every distance from the centre is halved, and with
$\frac{1}{3}$ it is divided by $3$.

![A grid with centre O at 0, 0. Triangle 4, 2; 8, 2; 4, 6 is enlarged with scale factor one half. Rays from O meet the image 2, 1; 4, 1; 2, 3 halfway to each vertex.](diagrams/scale-factor-half.png)

From $O(0, 0)$ to $(8, 2)$ is $8$ right and $2$ up. Half of that is $4$ right and $1$ up, so the
image vertex is $(4, 1)$. The image now lies between the centre and the object.

### 5. The centre inside or on the shape

The centre can be anywhere: outside the shape, inside it or on it. The method does not change.
Moves from the centre can go left or down; multiply them in the same way.

![A grid with centre 5, 4 inside a square with corners 4, 3; 6, 3; 6, 5; 4, 5. With scale factor 2 the image square has corners 3, 2; 7, 2; 7, 6; 3, 6 around it.](diagrams/centre-inside.png)

From the centre $(5, 4)$ to $(4, 3)$ is $1$ left and $1$ down. Twice that is $2$ left and
$2$ down, so the image vertex is $(3, 2)$.

When the centre is on a vertex of the object, that vertex does not move: its distance from the
centre is $0$, and $k \times 0 = 0$. A point that stays in the same place is called an
**invariant point**. An enlargement (with a scale factor other than $1$) has exactly one invariant
point, the centre. So the object and its image share a point only when the centre is on the object
(on its outline or inside it); when the centre is outside the object, there is no invariant point
on it.

**A shortcut that works only from $(0, 0)$.** When the centre is the origin, the moves from the
centre are the coordinates themselves, so you can multiply the coordinates: $(2, 1)$ with scale
factor $3$, centre $(0, 0)$, goes to $(6, 3)$. From any other centre this gives the wrong answer:
with centre $(1, 1)$ the same point goes to $(1, 1) + 3 \times (1, 0) = (4, 1)$, not $(6, 3)$.

### 6. Perimeter and area

Every length is multiplied by $k$, so:

- the **perimeter** is multiplied by $k$;
- the **area** is multiplied by $k^2$, because the length **and** the width are each
  multiplied by $k$.

![A 2 by 1 rectangle and its image with scale factor 3, a 6 by 3 rectangle cut into 9 copies of the small one. The perimeter goes from 6 to 18, times 3, and the area from 2 to 18, times 9.](diagrams/perimeter-and-area.png)

With scale factor $3$ the area is multiplied by $3^2 = 9$. With scale factor $\frac{1}{2}$ the
area is multiplied by $\left(\frac{1}{2}\right)^2 = \frac{1}{4}$.

## Worked examples

### Example 1

**Question:** Triangle $ABC$ has vertices $A(2, 2)$, $B(3, 2)$ and $C(2, 4)$. Enlarge it with
scale factor $3$, centre $(1, 1)$. Write the coordinates of the image.

**Method:** Count the moves from the centre $(1, 1)$ and multiply them by $3$.

- $A$: $1$ right, $1$ up. Times $3$: $3$ right, $3$ up, so $A^{\prime}$ is $(4, 4)$.
- $B$: $2$ right, $1$ up. Times $3$: $6$ right, $3$ up, so $B^{\prime}$ is $(7, 4)$.
- $C$: $1$ right, $3$ up. Times $3$: $3$ right, $9$ up, so $C^{\prime}$ is $(4, 10)$.

**Answer:** $A^{\prime}(4, 4)$, $B^{\prime}(7, 4)$, $C^{\prime}(4, 10)$

### Example 2

**Question:** In triangle $PQR$, $PQ = 5$ cm, $QR = 7$ cm and angle $Q$ is $48^\circ$. The
triangle is enlarged with scale factor $4$. Find $P^{\prime}Q^{\prime}$, $Q^{\prime}R^{\prime}$ and angle $Q^{\prime}$.

**Method:** Lengths are multiplied by $4$; angles do not change.
$P^{\prime}Q^{\prime} = 5 \times 4 = 20$ cm and $Q^{\prime}R^{\prime} = 7 \times 4 = 28$ cm.

**Answer:** $P^{\prime}Q^{\prime} = 20$ cm, $Q^{\prime}R^{\prime} = 28$ cm, angle $Q^{\prime} = 48^\circ$

### Example 3

**Question:** Triangle $T$ has vertices $(1, 2)$, $(3, 2)$ and $(1, 3)$. Its image has vertices
$(3, 4)$, $(9, 4)$ and $(3, 7)$. Describe the enlargement fully.

**Method:**

- The bottom side is $2$ long on the object and $6$ long on the image, so the scale factor is
  $6 \div 2 = 3$.
- Draw lines through $(3, 4)$ and $(1, 2)$, and through $(9, 4)$ and $(3, 2)$. They meet at
  $(0, 1)$.
- Check: from $(0, 1)$ to $(1, 2)$ is $1$ right and $1$ up. Times $3$ is $3$ right and $3$ up,
  which reaches $(3, 4)$.

**Answer:** An enlargement with scale factor $3$, centre $(0, 1)$

### Example 4

**Question:** Enlarge the triangle with vertices $(2, 8)$, $(10, 8)$ and $(2, 4)$ with scale
factor $\frac{1}{2}$, centre $(0, 0)$.

**Method:** Halve the moves from the centre. With the centre at $(0, 0)$ the moves are the
coordinates themselves.

- $(2, 8)$ becomes $(1, 4)$.
- $(10, 8)$ becomes $(5, 4)$.
- $(2, 4)$ becomes $(1, 2)$.

The side from $(2, 8)$ to $(10, 8)$ is $8$ long; its image is $4$ long, half as long.

**Answer:** $(1, 4)$, $(5, 4)$, $(1, 2)$

### Example 5

**Question:** A rectangle has vertices $(1, 1)$, $(7, 1)$, $(7, 5)$ and $(1, 5)$. Enlarge it
with scale factor $\frac{1}{2}$, centre $(3, 3)$.

**Method:** The centre is inside the rectangle. Halve each move from $(3, 3)$.

- $(1, 1)$: $2$ left, $2$ down. Half: $1$ left, $1$ down, so $(2, 2)$.
- $(7, 1)$: $4$ right, $2$ down. Half: $2$ right, $1$ down, so $(5, 2)$.
- $(7, 5)$: $4$ right, $2$ up. Half: $2$ right, $1$ up, so $(5, 4)$.
- $(1, 5)$: $2$ left, $2$ up. Half: $1$ left, $1$ up, so $(2, 4)$.

**Answer:** $(2, 2)$, $(5, 2)$, $(5, 4)$, $(2, 4)$

### Example 6

**Question:** A rectangle $3$ cm by $5$ cm is enlarged with scale factor $3$. Find the perimeter
and the area of the image.

**Method:** The object has perimeter $3 + 5 + 3 + 5 = 16$ cm and area $3 \times 5 = 15$ cm$^2$.

- Perimeter: $16 \times 3 = 48$ cm.
- Area: $15 \times 3^2 = 15 \times 9 = 135$ cm$^2$.
- Check: the image is $9$ cm by $15$ cm, and $9 \times 15 = 135$.

**Answer:** Perimeter $48$ cm, area $135$ cm$^2$

### Example 7

**Question:** (a) A square of area $144$ cm$^2$ is enlarged with scale factor $\frac{1}{3}$.
Find the area of the image. (b) A shape of area $6$ cm$^2$ has an image of area $54$ cm$^2$.
Find the scale factor.

**Method:**

- (a) Area is multiplied by $\left(\frac{1}{3}\right)^2 = \frac{1}{9}$, so $144 \div 9 = 16$
  cm$^2$. Check: the side $12$ cm becomes $4$ cm, and $4 \times 4 = 16$.
- (b) The area is multiplied by $54 \div 6 = 9$. That is $k^2$, so $k = 3$.

**Answer:** (a) $16$ cm$^2$ (b) $3$

## Common mistakes

1. **Adding instead of multiplying.** Scale factor $2$ does not add $2$ to each length; it
   doubles each length.
2. **Multiplying the coordinates when the centre is not $(0, 0)$.** Multiply the moves from the
   centre, then start again from the centre.
3. **Counting from the wrong point.** The distance is measured from the centre to the vertex,
   not from the vertex to its image.
4. **Multiplying the area by $k$.** Area is multiplied by $k^2$: with scale factor $3$ the area is
   $9$ times as big, not $3$ times.
5. **Changing the angles.** Angles stay the same in every enlargement.
6. **Writing scale factor $2$ for a smaller image.** If the image is half the size, the scale
   factor is $\frac{1}{2}$.
7. **Describing an enlargement without its centre.** A full description needs the scale factor
   **and** the centre.

## Check yourself

1. Enlarge the point $(2, 1)$ with scale factor $3$, centre $(0, 0)$.
2. A side of $6$ cm becomes $2$ cm in an enlargement. What is the scale factor?
3. A shape of area $10$ cm$^2$ is enlarged with scale factor $2$. Find the area of the image.

**Answers**

1. $(6, 3)$
2. $\frac{1}{3}$
3. $40$ cm$^2$

## Summary

- An enlargement needs a scale factor and a centre.
- Each image vertex is on the ray from the centre through the object vertex, $k$ times as far
  from the centre.
- On a grid, multiply the moves from the centre by $k$.
- Lengths are multiplied by $k$; angles stay the same; the image is similar to the object.
- Scale factor $=$ image length $\div$ object length. Lines through corresponding vertices meet
  at the centre.
- A scale factor between $0$ and $1$ makes the image smaller.
- The centre may be outside, inside or on the shape.
- Perimeter is multiplied by $k$ and area by $k^2$.

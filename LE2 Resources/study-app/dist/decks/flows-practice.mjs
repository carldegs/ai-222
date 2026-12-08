const m = String.raw;
const solve = (text, math) => ({text, math});
const scalar = m`p_Y(y)=p_X(V(y))\,|V'(y)|`;
const vector = m`p_Y(\mathbf y)=p_X(V(\mathbf y))\,|\det J_V(\mathbf y)|`;
const inverse = m`a=\tilde a,\qquad b=(\tilde b-t(a))e^{-s(a)}`;
const nll = m`\ell(\mathbf y)=-\log p_Y(\mathbf y)`;
const composition = m`|\det J_V(\mathbf y)|=\prod_i|\det J_{V_i}(\mathbf x_i)|`;

export const examples = [
  {
    slide:14,discussion:13,title:'Reverse an interval and preserve its mass',kind:'Scalar change of variables',
    problem:m`Let $X$ be uniform on $[0,1]$ and let $Y=1-2X$. Find the support and density of $Y$. Find the probability that $Y\le 0$.`,
    hint:'Apply the decreasing transformation to both endpoints, then sort the outputs. For the probability, transform the inequality using the decreasing inverse.',
    solution:[
      solve('Evaluate the endpoints and sort them.',m`U(0)=1,\quad U(1)=-1,\quad Y\in[-1,1]`),
      solve('Invert the affine transform and take the derivative’s magnitude.',m`V(y)=\frac{1-y}{2},\quad |V'(y)|=\frac12`),
      solve('Apply the base density of one on its support.',m`p_Y(y)=p_X(V(y))\,|V'(y)|=1\cdot\tfrac12=\tfrac12`),
      solve('For the CDF, use the upper tail because the map decreases.',m`\Pr(Y\le0)=\Pr(X\ge1/2)=\tfrac12`)
    ],
    takeaway:'The sign of the derivative matters for the CDF inequality. Its magnitude matters for density.',
    trap:'An inverse derivative of negative one half must not produce negative density.',
    practice:{
      problem:m`Replace the map by $Y=3X-1$. Find the support and density.`,
      solution:[solve('Evaluate the endpoints of the increasing map.',m`Y\in[-1,2]`),solve('The inverse derivative is one third.',m`p_Y(y)=1\cdot\tfrac13=\tfrac13\quad(-1<y<2)`)]
    }
  },
  {
    slide:15,discussion:15,title:'Score data under an orientation-reversing map',kind:'Jacobian determinant',
    problem:m`Let $X$ be uniform on the unit square and $U(x_1,x_2)=(2x_1+x_2,-3x_2)$. Find the base point and density for $\mathbf y=(3/2,-3/2)$.`,
    hint:'Find the inverse point from the second coordinate first. The forward determinant is easy to compute from the triangular Jacobian.',
    solution:[
      solve('Recover the second coordinate, then undo the first coordinate’s shift and scale.',m`x_2=-y_2/3=\tfrac12,\qquad x_1=(y_1-x_2)/2=\tfrac12`),
      solve('The forward determinant multiplies the two diagonal entries.',m`J_U=\begin{bmatrix}2&1\\0&-3\end{bmatrix},\qquad\det J_U=-6`),
      solve('Use the reciprocal magnitude and the base density of one.',m`p_Y(\mathbf y)=\frac{p_X(\mathbf x)}{|\det J_U(\mathbf x)|}=\frac16`)
    ],
    takeaway:'A shear changes coordinates, and the determinant tells the net area change.',
    trap:'The negative determinant indicates orientation reversal. Use its magnitude in the density formula.',
    practice:{
      problem:m`Find the density at $\mathbf y=(4,-3/2)$ under the same flow.`,
      solution:[solve('Invert the point.',m`x_2=\tfrac12,\qquad x_1=(4-\tfrac12)/2=\tfrac74`),solve('The inverse point lies outside the unit square, so the base density is zero and the output density is zero.')]
    }
  },
  {
    slide:17,discussion:16,title:'Average log-density after the volume correction',kind:'Negative log-likelihood',
    problem:m`Two observations invert to base points with densities $1$ and $1/2$. The inverse determinant magnitudes at their data points are $1/2$ and $1/4$. Find the two data densities and the batch mean NLL.`,
    hint:'Apply the volume correction to each data point, then take logs before averaging.',
    solution:[
      solve('Multiply the base density and inverse volume factor for each point.',m`p_Y(y^{(1)})=1\cdot\tfrac12=\tfrac12,\qquad p_Y(y^{(2)})=\tfrac12\cdot\tfrac14=\tfrac18`),
      solve('Take the two negative logs.',m`\ell_1=\log2,\qquad\ell_2=\log8=3\log2`),
      solve('Average the losses across examples.',m`\overline\ell=(\log2+3\log2)/2=2\log2`)
    ],
    takeaway:'The objective scores each observation, then averages its log loss with the others.',
    trap:'The log of the mean density is a different quantity from the mean log-density.',
    practice:{
      problem:'Keep both base densities and change the second inverse determinant magnitude to 1. What is the mean NLL?',
      solution:[solve('Both data densities become one half.',m`p_Y(y^{(1)})=p_Y(y^{(2)})=\tfrac12`),solve('Average the two identical scores.',m`\overline\ell=\log2`)]
    }
  },
  {
    slide:22,discussion:22,title:'Undo a scale and shift that depend on the copied value',kind:'RealNVP',
    problem:m`Copy $x_1$, use constant log-scale $\log 2$, and use shift $t(x_1)=x_1$. Recover the input for output $(3,11)$. Verify it with a forward pass.`,
    hint:'The output’s first coordinate gives the shift. Subtract it before dividing by two.',
    solution:[
      solve('Recover the unchanged coordinate.',m`x_1=y_1=3`),
      solve('Reverse the shift and scale in that order.',m`x_2=(y_2-t(x_1))e^{-s(x_1)}=(11-3)/2=4`),
      solve('Use the same scale and shift in the forward pass.',m`U(3,4)=(3,4\cdot2+3)=(3,11)`)
    ],
    takeaway:'The unchanged block makes the auxiliary scale and shift available in both directions.',
    trap:'Dividing the output by the scale before subtracting the original shift gives the wrong inverse.',
    practice:{
      problem:'What if the output is (1, 11) with the same layer?',
      solution:[solve('Get the new shift from the copied value.',m`x_1=1,\qquad t(x_1)=1`),solve('Reverse using that shift.',m`x_2=(11-1)/2=5`)]
    }
  },
  {
    slide:23,discussion:23,title:'Read the inverse log-determinant without differentiating the shift',kind:'Triangular Jacobian',
    problem:m`A coupling layer has one copied coordinate and two changed coordinates with forward log-scales $\log 2$ and $-\log 4$. Find its inverse determinant and inverse log-determinant at this point.`,
    hint:'Each changed-coordinate inverse scale is the reciprocal of its forward scale.',
    solution:[
      solve('Compute the inverse diagonal scales.',m`e^{-\log 2}=\tfrac12,\qquad e^{-(-\log 4)}=4`),
      solve('The identity entry contributes a factor of one.',m`\det J_V=1\cdot\tfrac12\cdot4=2`),
      solve('The negative sum of the given log-scales agrees.',m`\log|\det J_V|=-\log2+\log4=\log2`)
    ],
    takeaway:'A volume expansion in one coordinate can offset contraction in another.',
    trap:'The forward log-determinant has the opposite sign at the paired point.',
    practice:{
      problem:m`Change the first forward log-scale to $\log 4$. Find the inverse log-determinant.`,
      solution:[solve('Take the negative sum at the new point.',m`-\log4+\log4=0`),solve('A log determinant of zero corresponds to determinant magnitude one.')]
    }
  },
  {
    slide:24,discussion:24,title:'Evaluate each inverse on the state it receives',kind:'Composed flow',
    problem:m`Apply $U_1(x)=e^x$ first and $U_2(h)=2h$ second. For $y=4$, find the base point and inverse log-determinant of the composition.`,
    hint:'Undo the doubling first. The derivative of the logarithm must be evaluated at that intermediate value.',
    solution:[
      solve('Start with the inverse of the second layer.',m`h=V_2(4)=4/2=2,\qquad V_2'(4)=\tfrac12`),
      solve('Evaluate the inverse of the first layer and its derivative at that state.',m`x=V_1(2)=\log 2,\qquad V_1'(2)=\tfrac12`),
      solve('Multiply the inverse scales and take the log.',m`\log|\det J_V(4)|=\log\left(\tfrac12\cdot\tfrac12\right)=-2\log2`)
    ],
    takeaway:'The inverse execution order determines the evaluation point for each derivative.',
    trap:'The logarithm layer receives two, not the original observed value four.',
    practice:{
      problem:'Repeat for observed value 8.',
      solution:[solve('The intermediate value is 4 and its log is the base point.',m`h=4,\qquad x=\log4`),solve('Use the inverse Jacobian factors at 8 and 4.',m`\log|\det J_V(8)|=\log\left(\tfrac12\cdot\tfrac14\right)=-3\log2`)]
    }
  },
  {
    slide:26, discussion:25, title:'Can the denser base point give the worse data score?', kind:'Likelihood comparison',
    problem:m`Two flows share the base density $p_X(x)=2(1-x)$ on $[0,1]$, zero outside. Model A uses $U_A(x)=x$. Model B uses $U_B(x)=2x$. For the observed $y=1/2$, which model reaches the denser base point? Which gives the observation greater density?`,
    hint:'Write each inverse and its derivative before substituting the observation.',
    solution:[
      solve('Score the observation by inverse change of variables.',m`p_Y(y)=p_X(V(y))\,|V'(y)|`),
      solve('A leaves lengths unchanged.',m`V_A(y)=y,\quad p_X(1/2)=2(1-1/2)=1,\quad p_A(1/2)=1\cdot1=1`),
      solve('B stretches base intervals to twice their width.',m`V_B(y)=y/2,\quad p_X(1/4)=2(1-1/4)=3/2,\quad p_B(1/2)=(3/2)(1/2)=3/4`),
      solve('B reaches denser base territory. Under B, a small interval around the observation pulls back to half the width. A gives the higher data density, hence the lower negative log-likelihood for this observation.')
    ],
    takeaway:'Compare both the base density and the width of the interval that maps to the observed neighborhood.',
    trap:'The inverse derivative in B is one half. Using two would count the expansion twice.',
    practice:{
      problem:m`Keep the same models and score $y=3/4$. Does the data-density ranking change?`,
      solution:[solve('Evaluate the same two densities at the new observation.',m`p_A(3/4)=2(1-3/4)=1/2,\qquad p_B(3/4)=2(1-3/8)/2=5/8`),solve('B now gives the larger density. A model that scores one observation better need not score every observation better.')]
    }
  }
];

const step = (formula, substitution, explanation) => ({formula, substitution, explanation});
const item = (slide,marks,prompt,answer,...steps) => ({slide,marks,prompt,answer,steps});

export const flowExam = {
  problems:[
    {
      title:'Reflect and stretch a uniform density',
      setup:m`Let $X$ be uniform on $[0,2]$, so its density there is $1/2$. Take $Y=U(X)=-3X$. All logarithms in the exam are natural unless stated otherwise.`,
      parts:[
        item(14,2,'Find the inverse and the support of Y.',
          'Award 1 mark for the inverse and 1 for the two endpoints in ascending order.',
          step(m`y=-3x\quad\Longrightarrow\quad x=V(y)`,m`V(y)=-y/3,\qquad U([0,2])=[-6,0]`)),
        item(14,3,m`Find the CDF at $y=-3$ and the density there.`,
          'Award 1 mark for the reversed inequality, 1 for the correct CDF, and 1 for the density.',
          step(m`F_Y(y)=\Pr(X\ge V(y))`,m`F_Y(-3)=\Pr(X\ge1)=(2-1)(1/2)=\tfrac12`),
          step(scalar,m`p_Y(-3)=p_X(1)\,|-1/3|=\tfrac12\cdot\tfrac13=\tfrac16`)),
        item(14,3,m`Find the image of the interval $[0,1/2]$. Compute the probability of each interval under its own variable.`,
          'Award 1 mark for the correct output interval and 1 mark for each probability.',
          step(m`U([a,b])=[U(b),U(a)]`,m`U([0,1/2])=[-3/2,0]`),
          step(m`\Pr(a\le X\le b)=(b-a)p_X`,m`\Pr(0\le X\le1/2)=\tfrac12\cdot\tfrac12=\tfrac14`),
          step(m`\Pr(c\le Y\le d)=(d-c)p_Y`,m`\Pr(-3/2\le Y\le0)=\tfrac32\cdot\tfrac16=\tfrac14`))
      ]
    },
    {
      title:'Score one observation under an affine coupling layer',
      setup:m`Use a uniform base density $1/4$ on $[0,2]\times[0,2]$. The first coordinate is copied. The second has constant log-scale $\log2$ and shift $t(x_1)=x_1$. Observe $\mathbf y=(1,3)$.`,
      parts:[
        item(22,3,'Recover the base point and verify it with a forward pass.',
          'Award 1 mark for each recovered coordinate and 1 for the verified forward pass.',
          step(inverse,m`x_1=1,\qquad x_2=(3-1)\cdot\tfrac12=1`),
          step(m`U(\mathbf x)=(x_1,x_2e^{s(x_1)}+t(x_1))`,m`U(1,1)=(1,1\cdot2+1)=(1,3)`)),
        item(23,3,'Write the inverse Jacobian and find its determinant and log absolute determinant.',
          'Award 1 mark for the matrix, 1 for the determinant, and 1 for the log absolute determinant.',
          step(m`[J_V]_{ij}=\frac{\partial x_i}{\partial y_j}`,
            m`J_V=\begin{bmatrix}1&0\\-1/2&1/2\end{bmatrix}`,
            'The changed inverse coordinate is one half of the difference between the second and first observed coordinates.'),
          step(m`\det J_V=(J_V)_{11}(J_V)_{22}`,m`\det J_V=1\cdot\tfrac12=\tfrac12`),
          step(m`\log|\det J_V|=-s(x_1)`,m`\log|\det J_V|=-\log2`)),
        item(17,3,'Find the model density of the observation and its negative log-likelihood.',
          'Award 1 mark for identifying the base density at the recovered point, 1 for the data density, and 1 for the exact loss.',
          step(vector,m`p_Y(1,3)=p_X(1,1)\,\tfrac12=\tfrac14\cdot\tfrac12=\tfrac18`),
          step(nll,m`\ell(1,3)=-\log(1/8)=3\log2`))
      ]
    },
    {
      title:'Follow two inverse maps in their execution order',
      setup:m`Let $U_1(x)=e^x$ and $U_2(h)=2h+1$, applied in that order. The base is uniform on $[0,1]$. Observe $y=5$. You may use $0<\log2<1$.`,
      parts:[
        item(24,3,'Give both inverse formulas, state the order, and compute the intermediate state and recovered base point.',
          'Award 1 mark for the pair of inverse formulas, 1 for executing the second inverse first and obtaining two, and 1 for the recovered log of two.',
          step(m`V=V_1\circ V_2,\quad V_2(y)=(y-1)/2,\quad V_1(h)=\log h`,m`h=V_2(5)=2,\qquad x=V_1(2)=\log2`)),
        item(24,3,'Find both inverse derivative factors at the appropriate inputs and their product.',
          'Award 1 mark for each derivative evaluated at the correct point and 1 for their product.',
          step(m`V_2'(y)=\tfrac12,\qquad V_1'(h)=1/h`,m`V_2'(5)=\tfrac12,\qquad V_1'(2)=\tfrac12`),
          step(composition,m`|V'(5)|=\tfrac12\cdot\tfrac12=\tfrac14`)),
        item(16,3,'Find the observed density and its log. Explain why evaluating the logarithm layer’s derivative at the original observation gives the wrong result.',
          'Award 1 mark for the density, 1 for the log-density, and 1 for explaining that the logarithm layer receives the intermediate state of two.',
          step(scalar,m`p_Y(5)=p_X(\log2)\,\tfrac14=1\cdot\tfrac14=\tfrac14`,'The recovered point lies inside the base support.'),
          step(m`\log p_Y(y)=\log p_X(V(y))+\log|V'(y)|`,m`\log p_Y(5)=0+\log(1/4)=-2\log2`))
      ]
    }
  ],
  theory:[
    item(5,2,'What two properties ensure each allowed output has exactly one preimage?',
      'Award 1 mark for distinct inputs mapping to distinct outputs and 1 for reaching every point of the stated output space.'),
    item(15,2,'Explain why the density formula uses the magnitude of the determinant. Which transform’s Jacobian is taken at the observed data point?',
      'Award 1 mark for explaining that orientation reversal can make the determinant negative while volume is positive. Award 1 for the inverse Jacobian at the observation.'),
    item(22,2,'Why can RealNVP use an auxiliary scale network that has no inverse?',
      'Award 1 mark for recovering the unchanged block verbatim and 1 for explaining that the inverse only reevaluates the scale network on that block.'),
    item(24,2,'Why can alternating masks between coupling layers be useful even though every individual layer is invertible?',
      'Award 1 mark for identifying that a single layer leaves a block unchanged and 1 for explaining that another layer can then transform those coordinates and let the blocks interact.'),
    item(27,2,'Contrast the path used to score a held-out digit with the path used to generate a new one.',
      'Award 1 mark for using the inverse, the base density, and the determinant to score a digit. Award 1 for sampling the base and applying the generative map to generate.')
  ]
};

const m = String.raw;

function equation(slide,title,tex,purpose,read,symbols,example,insight) {
  return {slide,formula:[title,tex,'Source slide ' + slide + '.'],context:{purpose,read,symbols,example,insight}};
}

const U = [m`$U$`,'Generative map from base to data.'];
const V = [m`$V=U^{-1}$`,'Normalizing map from data back to base.'];
const x = [m`$x,\mathbf x$`,'Base point, scalar or vector.'];
const y = [m`$y,\mathbf y$`,'Data point, scalar or vector.'];
const pX = [m`$p_X$`,'Density of the chosen base distribution.'];
const pY = [m`$p_Y$`,'Density on the data side under the flow model.'];
const jV = [m`$J_V(\mathbf y)$`,'Jacobian of the inverse map evaluated at its input, the data point.'];
const det = [m`$|\det J|$`,'Magnitude of the local volume scale.'];
const d = [m`$d,D$`,'Number of copied coordinates and total number of coordinates.'];
const a = [m`$\mathbf a,\mathbf b$`,'Copied and transformed base blocks.'];
const abOut = [m`$\tilde{\mathbf a},\tilde{\mathbf b}$`,'Corresponding data blocks.'];
const scale = [m`$s(\mathbf a),t(\mathbf a)$`,'Log-scale and translation computed using the copied block.'];
const stages = [m`$\mathbf x_0,\ldots,\mathbf x_N$`,'States along generation, from base to data.'];

export const flowEquations = {
  directions:equation(3,'Generative and normalizing directions',m`Y=U(X),\qquad X=V(Y)=U^{-1}(Y)`,
    'Pick the map based on the quantity you already have.',
    'Send the base through U to generate an observation. Send an observation through V to get its base counterpart.',
    [U,V,[m`$X,Y$`,'Random variables for the base and modeled data.']],
    m`With $U(x)=2x+1$, a base draw $x=2$ gives data value $y=5$. Apply $V(y)=(y-1)/2$ to recover $2$.`,
    'A single fitted reversible transform supplies both directions.'),
  roundTrip:equation(5,'Inverse round trips',m`V(U(x))=x,\qquad U(V(y))=y`,
    'Check whether the forward and backward maps undo each other on their domains.',
    'Apply one map and its inverse to return to the point you started with.',
    [U,V,x,y],
    m`For $U(x)=3x$ and $V(y)=y/3$, the path $2\to6\to2$ verifies one round trip.`,
    'Both equalities must hold for all allowed inputs. They express distinctness and coverage of the stated output space.'),
  substitution:equation(9,'Substitution changes values and interval widths',m`\int_{a}^{b} f(g(x))g'(x)\,dx
    =\int_{g(a)}^{g(b)}f(u)\,du,\qquad u=g(x)`,
    'Recall how integration changes when a new variable is introduced.',
    'Transform the limits of integration and use the derivative to convert signed interval widths.',
    [[m`$a,b$`,'Original integration limits.'],[m`$u$`,'New integration variable.'],[m`$g'(x)$`,'Signed derivative converting dx to du.']],
    m`For $u=2x$, the interval $[0,1]$ becomes $[0,2]$ and $du=2\,dx$.`,
    'A decreasing map swaps the order of the limits. A density must represent a positive probability per unit length.'),
  cdfEvent:equation(10,'Start from the output CDF event',m`F_Y(y)=\Pr(Y\le y)=\Pr(U(X)\le y)`,
    'Find the probability of being at or below a data-side threshold.',
    'Write the output event, then replace the random output with its generative transformation.',
    [[m`$F_Y$`,'Cumulative distribution function of the data-side random variable.'],[m`$\Pr$`,'Probability of the event.'],U,y],
    m`For $U(x)=2x$, the CDF at $1$ starts from $\Pr(2X\le1)$.`,
    'Apply the inverse to the inequality next. Check whether it preserves or reverses order.'),
  cdfBranches:equation(12,'Map the threshold and choose the correct tail',m`F_Y(y)=
    \begin{cases} F_X(V(y)),& U\text{ increasing},\\
    1-F_X(V(y)),& U\text{ decreasing}.\end{cases}`,
    'Translate a data-side CDF query into a base-side probability.',
    'Apply the inverse to the threshold. Use the lower tail for an increasing map and the upper tail for a decreasing map.',
    [U,V,[m`$F_X$`,'Base CDF, integrating the density from the lower end of its support.'],[m`$F_Y$`,'Data-side CDF.']],
    m`Under $U(x)=-2x$, $F_Y(-1)=1-F_X(1/2)$. For $X$ uniform on $[0,1]$, this is $1/2$.`,
    'Continuity lets the upper tail be written as one minus the CDF. The unchanged inequality on slide 11 is the increasing case.'),
  cdfDerivative:equation(13,'Differentiate the mapped CDF',m`\begin{aligned}
    \frac{d}{dy}F_X(V(y))&=p_X(V(y))\,V'(y),\\
    \frac{d}{dy}[1-F_X(V(y))]&=-p_X(V(y))\,V'(y).
    \end{aligned}`,
    'Recover density by differentiating the appropriate CDF branch.',
    'The derivative of the base CDF is its density. The chain rule contributes the derivative of the inverse threshold.',
    [pX,V,[m`$V'(y)$`,'Signed rate of change of the inverse threshold.'],[m`$F_X$`,'Base CDF.']],
    m`With $U(x)=-2x$, $V'(y)=-1/2$. The decreasing expression gives $-1\cdot(-1/2)=1/2$ when the base density is $1$.`,
    'For increasing maps the sign already gives a nonnegative density. For decreasing maps the upper tail supplies the extra minus sign.'),
  scalarDensity:equation(14,'One-dimensional change of variables',m`p_Y(y)=p_X(V(y))\,|V'(y)|`,
    'Score a data-side point by looking up its base density and correcting for the local width.',
    'Evaluate the base density at the inverse point, then multiply by the magnitude of the inverse derivative.',
    [pX,pY,V,[m`$|V'(y)|$`,'Positive scale from a small data interval back to a base interval.']],
    m`For $X$ uniform on $[0,1]$ and $U(x)=2x$, the inverse density calculation gives $p_Y(y)=1/2$ on $[0,2]$.`,
    'The transformed support changes with U. A base density outside the inverse point’s support contributes zero.'),
  jacobian:equation(15,'Inverse Jacobian entries',m`\bigl[J_V(\mathbf y)\bigr]_{ij}=\frac{\partial x_i}{\partial y_j}`,
    'Record how each recovered base coordinate responds to each data coordinate.',
    'Row i describes recovered coordinate i. Column j describes a change in data coordinate j.',
    [jV,x,y,[m`$i,j$`,'Row and column index.']],
    m`For $V(y_1,y_2)=(y_1/2,-y_2/3)$, the diagonal entries are $1/2$ and $-1/3$, with off-diagonal entries zero.`,
    'The determinant combines these derivatives into one local volume factor.'),
  vectorDensity:equation(15,'Multivariate change of variables',m`p_Y(\mathbf y)=p_X(V(\mathbf y))\,|\det J_V(\mathbf y)|`,
    'Extend the one-dimensional rule from width to local volume.',
    'Evaluate base density after applying the inverse, then multiply by the inverse volume scale.',
    [pX,pY,V,jV,det],
    m`For an inverse that scales axes by $1/2$ and $-1/3$, the determinant is $-1/6$ and the density multiplier is $1/6$.`,
    'The absolute value removes orientation. The magnitude is still required even when both densities are known.'),
  inverseDet:equation(15,'Relate inverse and forward volume scales',m`|\det J_V(\mathbf y)|=\frac{1}{|\det J_U(V(\mathbf y))|}`,
    'Use a forward Jacobian when the corresponding inverse derivative is inconvenient.',
    'At paired points the Jacobian matrices are inverses, so their determinant magnitudes are reciprocals.',
    [U,V,jV,[m`$J_U(V(\mathbf y))$`,'Forward Jacobian evaluated at the recovered base point.']],
    m`A forward volume factor of $6$ gives inverse multiplier $1/6$ at the paired data point.`,
    'Compute the forward Jacobian at the base point, not at an unrelated data coordinate. This follows by differentiating the inverse round trip.'),
  logDensity:equation(16,'Log density from the inverse',m`\log p_Y(\mathbf y)=\log p_X(V_\theta(\mathbf y))+\log|\det J_{V_\theta}(\mathbf y)|`,
    'Add the base log-density and volume correction for an observed point.',
    'Invert the data. Take the base log-density there and add the log magnitude of the inverse determinant.',
    [pX,pY,jV,[m`$\theta$`,'Flow parameters.']],
    m`A recovered base point with density $1/2$ and inverse multiplier $1/2$ gives log-density $-\log 2-\log2=-2\log2$.`,
    'The logarithm comes after taking the determinant magnitude. A forward determinant would appear with a minus sign at the paired base point.'),
  nll:equation(17,'Flow negative log-likelihood',m`\begin{aligned}
    \mathcal L(\theta)&=-\mathbb E_{\mathrm{data}}[\log p_Y(\mathbf y)]\\
    &\approx-\frac1m\sum_{i=1}^{m}\log p_Y(\mathbf y^{(i)})
    \end{aligned}`,
    'Train the map to assign higher model density to the observations.',
    'Negate the log-density and average over data. In training use the sample average for the current batch.',
    [pY,[m`$\mathcal L$`,'Negative log-likelihood objective.'],[m`$m$`,'Number of examples used for the average.'],[m`$\mathbf y^{(i)}$`,'Observed data example i.']],
    m`Two log-densities $-\log2$ and $-3\log2$ give mean NLL $2\log2$.`,
    'Substitute the full log-density expression before negating it. A continuous density can exceed one, so a per-point NLL need not be positive.'),
  split:equation(20,'Split the copied and changed blocks',m`\mathbf x=(\mathbf a,\mathbf b)=(\mathbf x_{1:d},\mathbf x_{d+1:D})`,
    'Identify which inputs provide the scale and shift conditioning.',
    'Group the first d selected coordinates as the copied block and put the others in the transformed block.',
    [a,d,[m`$\mathbf x$`,'Full base-side input vector to this layer.']],
    m`For $D=4$ and $d=2$, the blocks are $(x_1,x_2)$ and $(x_3,x_4)$.`,
    'A mask can select a different partition across layers.'),
  couplingForward:equation(21,'Affine coupling forward map',m`\tilde{\mathbf a}=\mathbf a,\qquad
    \tilde{\mathbf b}=\mathbf b\odot e^{s(\mathbf a)}+t(\mathbf a)`,
    'Generate the layer output while preserving a copy of its conditioning inputs.',
    'Keep the first block. Multiply the second by a positive elementwise scale and then shift it.',
    [a,abOut,scale,[m`$\odot$`,'Elementwise multiplication.']],
    m`A single changed coordinate $b=3$, log-scale $\log2$, and shift $1$ give $\tilde b=3\cdot2+1=7$.`,
    'Each transformed coordinate has its own scale and shift. They depend only on the copied block.'),
  couplingInverse:equation(22,'Affine coupling inverse',m`\mathbf a=\tilde{\mathbf a},\qquad
    \mathbf b=(\tilde{\mathbf b}-t(\mathbf a))\odot e^{-s(\mathbf a)}`,
    'Recover the layer input using only its output and the known scale and shift functions.',
    'Copy back the first block to evaluate the networks. Subtract the translation and divide by the scale.',
    [a,abOut,scale,[m`$e^{-s}$`,'Elementwise reciprocal of the forward scale.']],
    m`With $\tilde b=7$, shift $1$ and log-scale $\log2$, the input is $(7-1)/2=3$.`,
    'The first recovered block gives the same network inputs as during the forward pass.'),
  couplingJacobian:equation(23,'Inverse coupling Jacobian is triangular',m`J_V=
    \begin{bmatrix}
      I_d & 0\\
      \partial\mathbf b/\partial\tilde{\mathbf a} & \operatorname{diag}(e^{-s(\mathbf a)})
    \end{bmatrix}`,
    'Identify the derivative blocks that determine inverse volume scaling.',
    'The copied branch gives an identity and a zero. The changed branch has cross-derivatives and a diagonal derivative with respect to its own block.',
    [a,abOut,[m`$I_d$`,'Identity on the copied block.'],[m`$\operatorname{diag}(e^{-s})$`,'Diagonal of positive inverse scales.']],
    m`For one copied and one changed coordinate with scale $2$, the diagonal entries are $1$ and $1/2$, even when the lower-left entry varies.`,
    'The bottom-left block differentiates the recovered changed block with respect to the copied output block.'),
  couplingDet:equation(23,'Multiply the inverse diagonal scales',m`\det J_V=\prod_{i=1}^{D-d}e^{-s_i(\mathbf a)}
    =\exp\!\left(-\sum_{i=1}^{D-d}s_i(\mathbf a)\right)`,
    'Evaluate the determinant without forming the full derivative matrix.',
    'The copied diagonal entries are one. Multiply the changed diagonal entries and combine exponentials.',
    [d,[m`$s_i(\mathbf a)$`,'Forward log-scale for changed coordinate i.'],jV],
    m`Forward scales $2$ and $3$ give inverse determinant $(1/2)(1/3)=1/6$.`,
    'The lower-left cross-derivatives do not enter a block triangular determinant.'),
  couplingLogDet:equation(23,'Affine coupling inverse log-determinant',m`\log|\det J_V|=-\sum_{i=1}^{D-d}s_i(\mathbf a)`,
    'Get the exact inverse log-Jacobian contribution of one coupling layer.',
    'Take the log of the product of positive inverse scales, or simply negate and add the forward log-scales.',
    [d,[m`$s_i(\mathbf a)$`,'Forward log-scale evaluated at this layer’s copied block.'],jV],
    m`Log-scales $\log2$ and $-\log2$ give inverse log-determinant zero.`,
    'An inverse contributes the negative of the forward sum at paired points. A following layer may predict different scales from a different state.'),
  composition:equation(24,'Reverse the order of the layer inverses',m`\begin{aligned}
    U&=U_N\circ\cdots\circ U_2\circ U_1\\
    V&=V_1\circ V_2\circ\cdots\circ V_N
    \end{aligned}`,
    'Determine the execution order for a flow with several invertible layers.',
    'Run each composition from right to left. Undo the last forward layer first.',
    [[m`$U_i$`,'Generative layer i.'],[m`$V_i=U_i^{-1}$`,'Inverse of layer i.'],[m`$\circ$`,'Function composition.']],
    m`Adding $1$ and then doubling maps $2$ to $6$. Divide $6$ by $2$ and then subtract $1$ to recover $2$.`,
    'Reversing execution order matters because most transformations do not commute.'),
  chainDet:equation(24,'Compose inverse Jacobians at their own inputs',m`\begin{aligned}
    \mathbf x_{i-1}&=V_i(\mathbf x_i)\\
    |\det J_V(\mathbf y)|&=\prod_{i=1}^{N}|\det J_{V_i}(\mathbf x_i)|
    \end{aligned}`,
    'Accumulate the total volume factor while solving for the base point.',
    'Feed the result of one inverse into the next. Multiply determinant magnitudes of those inverse layers evaluated at their recorded inputs.',
    [stages,[m`$J_{V_i}(\mathbf x_i)$`,'Jacobian of inverse layer i at the state it receives.'],det],
    m`An inverse shift has scale factor $1$ and an inverse doubling has $1/2$. Their product is $1/2$.`,
    'The chain rule multiplies Jacobians in order. Determinants then multiply as scalars, but each must be evaluated at the correct state.'),
  chainLogDensity:equation(24,'Add layer log-determinants to the base log-density',m`\log p_Y(\mathbf y)=\log p_X(\mathbf x_0)
    +\sum_{i=1}^{N}\log|\det J_{V_i}(\mathbf x_i)|`,
    'Score data under a composition of reversible layers.',
    'Map the observed data back through the layers, add their log volume corrections, then add the base term.',
    [stages,pX,pY,[m`$N$`,'Number of flow layers.']],
    m`For base log-density $-\log2$ and layer contributions $0$ and $-\log2$, the data log-density is $-2\log2$.`,
    'Avoid evaluating every layer’s determinant at the original data point. The inverse path supplies the appropriate point for each.'),
  bitsPerDimension:equation(28,'Bits per dimension for an image likelihood',m`\mathrm{bpd}=\frac{-\log P_{\rm model}(\mathbf y)}{D\log 2}`,
    'Express a comparable image likelihood score per scalar coordinate in base-2 units.',
    'Divide negative natural-log probability by log two to convert to bits, then divide by the count of coordinates.',
    [[m`$P_{\rm model}(\mathbf y)$`,'Probability of the discretized image under a common evaluation protocol.'],[m`$D$`,'Number of scalar image coordinates.'],[m`$\mathrm{bpd}$`,'Bits per dimension for one example, averaged over the evaluation set.']],
    m`For a two-coordinate image with probability $1/8$, its score is $3\log2/(2\log2)=3/2$ bits per dimension.`,
    'A result for a continuous density can require a discretization or dequantization correction before it is comparable with image-likelihood numbers.')
};

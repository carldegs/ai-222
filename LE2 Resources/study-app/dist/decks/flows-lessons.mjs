const m = String.raw;

export const flowLessons = [
  {
    title:'Read a flow in both directions',
    context:'Imagine turning a draw from a familiar Gaussian into a handwritten digit. Could you recover the exact draw from that generated image? A flow builds this reversibility into the transformation so the same model can generate and score examples.',
    summary:'The lecture calls the simple base variable X and the data variable Y. The generative map U sends X to Y. The normalizing map V sends Y back to X.',
    recall:'To generate, start at the base and apply U. To score data, start at the observed y and apply V before evaluating the base density.',
    steps:[
      {slide:1,end:1,title:'Normalizing Flows',explain:['Rowel Atienza’s lecture builds a change-of-variables formula and implements the reversible map with affine coupling layers.']},
      {slide:2,end:3,title:'Choose the direction from the quantity you have',explain:[
        m`The [[2:two density curves]] show a simple base distribution and a more structured distribution on the data side. Drawing a random number from the base and transforming it gives a draw from the model on the data side. Reversing the map recovers the corresponding base value for a given observation.`,
        m`In the [[3:Gaussian-to-MNIST diagram]], use $X$ for the base and $Y$ for the data. Write $U$ for generation and $V=U^{-1}$ for normalization. Slide 2 calls the base $Z$ and uses other function names. We follow the notation from slide 3 through the rest of the deck.`,
        'The 3D Gaussian sketch illustrates the direction. An ordinary differentiable bijection for likelihood on full-dimensional images needs matching dimensions on the base and data sides.'
      ],formulas:['directions'],figure:{page:3,box:[8,29,72,62],caption:'Read the arrows between the Gaussian sketch and the digit. The generative path goes from left to right, and the normalizing path retraces it.'},
      check:['Which direction do you use to start from a new Gaussian draw?','Use U, the generative direction from the base sample to the modeled data.']},
      {slide:4,end:6,title:'Explain what makes a transformation reversible',explain:[
        'A bijection assigns distinct inputs to distinct outputs and reaches every point in its stated output space. In [[4:one-to-one arrows]], the first property keeps two distinct inputs from competing for one inverse value. Coverage of the output space gives each allowed output a preimage. Recall the autoencoder that stores the average of two numbers. Its decoder can draw a plausible pair, but both (1, 5) and (5, 1) give code 3. A flow inverse must recover the particular input for every point in its domain.',
        m`The [[5:inverse arrows]] recover the same starting point if you apply $U$ and then $V$, or start on the data side and apply the maps in the opposite order. The domain matters. Squaring is reversible on the positive reals with a positive-root inverse, while unrestricted squaring sends 1 and −1 to the same value.`,
        'The [[6:design requirements]] ask for practical forward evaluation, inversion, and a tractable Jacobian determinant. The Jacobian is the matrix of local derivatives. Its determinant tells how much a small volume changes under the transformation.'
      ],formulas:['roundTrip'],figure:{page:5,box:[4,23,91,72],caption:'Trace the green forward arrow and the red inverse arrow for the same dot. It returns to its original point.'},
      check:['Why is unrestricted squaring unsuitable as an invertible layer?','Two inputs, 1 and −1, produce the same output. There is no unique input to recover from that output.']}
    ]
  },
  {
    title:'Transform a one-dimensional density without changing mass',
    context:'A rubber ruler stretches to twice its length. A fixed amount of probability now occupies twice as much space, so its density drops by half. A flow must account for that change of width and for maps that reverse direction.',
    summary:'The output density equals the base density at the inverse point multiplied by the magnitude of the inverse derivative. A decreasing map reverses the CDF inequality.',
    recall:'Evaluate the base density at V(y) and use the magnitude of the derivative of V at y. Check that y lies in the transformed support.',
    steps:[
      {slide:7,end:9,title:'Use substitution to track a change of interval width',explain:[
        m`The [[7:change of variables divider]] introduces the question on [[8:transforming distributions]]. A density is probability per unit of length. To compute a probability, integrate the density over an interval. The support is the region where the distribution places its mass.`,
        m`In the [[9:substitution refresher]], $u=g(x)$ changes both the input values and the widths of small intervals. The signed differential $du=g'(x)\,dx$ also changes the order of the limits if $g$ decreases. This is a generic calculus example. Below, the specific inverse map is $V$.`
      ],formulas:['substitution'],
      check:['A uniform distribution occupies an interval of width one half. Can its density be 2? What is the probability of the whole interval?','Yes. Its probability is the rectangle’s area, height 2 times width one half, which equals 1. A density gives probability per unit length.']},
      {slide:10,end:12,title:'Translate the output CDF event back to the input',explain:[
        m`A cumulative distribution function (CDF) gives the probability that a random variable is at or below the supplied threshold. Start from the [[10:CDF definition]] for $Y$. Replace $Y$ with $U(X)$ and apply the inverse $V$ to the two sides of the inequality.`,
        m`The [[11:monotonicity line]] shows the inequality kept in the same direction, which is the increasing case. A strictly decreasing $V$ flips it. In the first case, the [[12:integral]] accumulates base density on the left of $V(y)$. In the second it uses the upper tail on the right, which is $1-F_X(V(y))$ for a continuous variable.`,
        m`For $U(x)=-2x$ at $y=-1$, the event $-2X\le -1$ means $X\ge 1/2$. With a uniform base on $[0,1]$, this has probability $1/2$.`
      ],formulas:['cdfEvent','cdfBranches'],
      check:['With a decreasing flow, why do you take the upper tail of the base for the output CDF?','Applying the decreasing inverse reverses the inequality. Output at or below y corresponds to base at or above V(y).']},
      {slide:13,end:14,title:'Differentiate the CDF to recover the density',explain:[
        m`In the increasing case, the [[13:differentiation step]] can be read directly as the derivative of an integral with upper limit $V(y)$. First evaluate the base density at the limit, then multiply by the rate $V'(y)$ at which the limit moves. This is the fundamental theorem of calculus followed by the chain rule.`,
        m`The decreasing case has $1-F_X(V(y))$. Its extra minus sign cancels the negative derivative. The [[14:absolute-value formula]] handles both cases at once. Evaluate it on the image of the base support where the inverse is defined. The output density is zero off that support.`,
        'In the demo, stretch or reverse a uniform interval. Its width and density change in opposite proportions, so the shaded probability stays fixed.'
      ],formulas:['cdfDerivative','scalarDensity'],lab:'density',
      check:['If the generative map doubles interval widths, how does density change at the corresponding points?','It halves. The inverse derivative has magnitude one half, preserving the probability of the mapped interval.']}
    ]
  },
  {
    title:'Score data with a Jacobian and negative log-likelihood',
    context:'A two-dimensional map may stretch one direction, shrink another, and turn the space over. The determinant combines those local effects into a signed volume scale. To score an observed point, recover the base point and correct for the volume.',
    summary:'Multivariate change of variables multiplies the base density by the magnitude of the inverse Jacobian determinant. In log space this becomes a sum, negated for training.',
    recall:'A negative determinant indicates orientation reversal. Density uses the absolute determinant. The minus sign in NLL applies to both log terms.',
    steps:[
      {slide:15,end:15,title:'Replace the scalar derivative with a volume scale',explain:[
        m`The [[15:multivariate formula]] uses a diffeomorphism, a differentiable bijection with a differentiable inverse. Its Jacobian contains the derivative of each output coordinate with respect to each input coordinate. We use $J_V(\mathbf y)=\partial \mathbf x/\partial \mathbf y$ to score data.`,
        'Locally the Jacobian acts like a linear transformation. The magnitude of its determinant is how much it scales volume. The determinant can be negative when the map reverses orientation. The magnitude keeps probabilities nonnegative.',
        m`If the generative map doubles the first axis and triples the second, a small rectangle has six times the area after generation. Its density is divided by six at the corresponding point. Equivalently, the inverse map multiplies area by $1/6$.`
      ],formulas:['jacobian','vectorDensity','inverseDet'],figure:{page:15,box:[24,45,52,42],caption:'Follow the color-coded factors. The base density is evaluated at the recovered input, then scaled by how much volume that inverse map recovers.'},
      check:['What does a negative determinant tell you, and which part changes the density?','The sign describes orientation. The magnitude describes the volume scaling used to change the density.']},
      {slide:16,end:17,title:'Add the two log terms, then negate their average',explain:[
        m`The [[16:log-density rule]] takes the logarithm of a product. For an observation $\mathbf y$, compute $\mathbf x=V_\theta(\mathbf y)$, evaluate the base log-density there, and add the log magnitude of the inverse Jacobian determinant at $\mathbf y$. The parameter vector $\theta$ controls the reversible map.`,
        'The [[17:negative log-likelihood objective]] averages that data score and negates it so an optimizer can minimize a loss. In a minibatch, use the mean of the per-example losses. An observation can be easier to fit both because its inverse lies at a high-density base point and because of the volume correction.',
        '“Exact likelihood” means the density is tractable under the current model. How well that density fits unseen data still depends on the model and training.'
      ],formulas:['logDensity','nll'],
      check:['Which two quantities appear in the log density evaluated at an observed data point?','The base log-density at the inverse point and the inverse log absolute Jacobian determinant at the observed point.']}
    ]
  },
  {
    title:'Build and invert an affine coupling layer',
    context:'A generic neural network can be hard to reverse. RealNVP copies one block and uses it to decide how to scale and shift the other. The copied values give you everything needed to undo that scale and shift.',
    summary:'Split the coordinates, copy the first block, and scale and shift the second using the first. Recover the first block directly before undoing the affine transform.',
    recall:'Undo the shift before undoing the scale. Exponentiating s makes the scale positive and nonzero.',
    steps:[
      {slide:18,end:19,title:'Choose a transform with a simple inverse',explain:[
        'The [[18:RealNVP introduction]] uses affine coupling as one way to implement an invertible map. The [[19:flow taxonomy]] presents several tradeoffs. An elementwise bijection is easy to undo but cannot mix coordinates on its own. Coupling builds dependence between subsets while keeping the inverse accessible.',
        'An affine transform scales and then shifts its argument. A coupling layer lets the scale and shift depend on a separate block of coordinates. The full layer can be nonlinear even though the transformed block uses an affine operation for a fixed copied block.'
      ]},
      {slide:20,end:21,title:'Copy one block and transform the other',explain:[
        m`The [[20:partition]] splits $D$ coordinates after index $d$. A mask selects which coordinates go in the copied block. The auxiliary networks $s$ and $t$ both read the copied values $\mathbf x_{1:d}$ and emit one value per coordinate of the transformed block.`,
        m`The [[21:forward equations]] exponentiate the outputs of $s$. Think of $s$ as log-scale, so the actual scale is positive even if $s$ is negative. Multiply each transformed coordinate by its own scale, then add the corresponding translation from $t$. The copied block is unchanged.`
      ],formulas:['split','couplingForward'],
      check:['What makes the scale safe to divide by when inverting?','Exponentiation gives a strictly positive scale for every finite log-scale.']},
      {slide:22,end:22,title:'Recover the conditioning block and reverse the arithmetic',explain:[
        m`In the [[22:inverse equations]], the copied block is already present in the output. Use it to compute the same $s$ and $t$. Then subtract $t$ from the transformed output and multiply by $\exp(-s)$, which is division by $\exp(s)$.`,
        'The scale and shift networks only need to be evaluated on recovered inputs. The inverse of the whole coupling layer requires neither auxiliary network to be invertible itself.'
      ],formulas:['couplingInverse'],
      check:['Why can a noninvertible neural network still be used as the shift function?','The inverse recovers the network’s input from the copied block and evaluates it again. There is no need to solve for that input from its output.']}
    ]
  },
  {
    title:'Compute cheap log-determinants and compose layers',
    context:'Even a reversible map is inconvenient if every example requires a large dense determinant. The copied coordinates give the inverse coupling Jacobian a triangular structure. Combining these layers keeps each local determinant easy to compute.',
    summary:'The inverse coupling Jacobian is block lower triangular. Its log absolute determinant is the negative sum of the predicted log-scales. A composed inverse adds per-layer log determinants at the actual intermediate states.',
    recall:'The inverse executes the last generative layer first. Use each inverse log-determinant at that layer’s own input.',
    steps:[
      {slide:23,end:23,title:'Read the four blocks of the inverse Jacobian',explain:[
        m`The [[23:triangular Jacobian]] starts with the copied inverse output $\mathbf x_{1:d}=\mathbf y_{1:d}$. Its derivative with respect to the same block is the identity and its derivative with respect to the other block is zero.`,
        m`The lower block $\mathbf x_{d+1:D}$ depends on both output blocks. The lower-left derivative is with respect to $\mathbf y_{1:d}$, correcting the repeated $\mathbf y_{d+1:D}$ subscript on the slide. Holding the copied block fixed, the lower-right derivative is diagonal, with entries $\exp(-s_i)$, because each coordinate is scaled independently.`,
        'A block lower triangular matrix has determinant equal to the product of its diagonal-block determinants. The derivative through the scale and shift networks can enter the lower-left block, but that block does not enter the determinant. Multiplication of exponentials becomes addition in log space.'
      ],formulas:['couplingJacobian','couplingDet','couplingLogDet'],figure:{page:23,box:[21,27,60,64],caption:'Find the identity and the diagonal scale block. The determinant uses their diagonals, with one negative log-scale from each transformed coordinate.'},
      check:['Why does a complicated shift network not make the inverse log determinant expensive?','Derivatives through the shift network are in the lower-left block. The determinant of this triangular matrix depends only on its diagonal blocks.']},
      {slide:24,end:24,title:'Reverse the layer order and score each intermediate state',explain:[
        m`The [[24:composition rule]] writes $U_N\circ\cdots\circ U_1$. Composition means apply the rightmost function first. Label the generator’s intermediate states $\mathbf x_0,\ldots,\mathbf x_N$, with $\mathbf x_0=\mathbf x$ at the base and $\mathbf x_N=\mathbf y$ at the data. When inverting, first undo $U_N$ with $V_N$, and finish with $V_1$.`,
        'The chain rule multiplies the Jacobians at the intermediate points. A determinant of a matrix product is a product of determinants, and log turns their absolute product into a sum. Each coupling layer’s scales can depend on the state passed to that layer.',
        'One layer leaves its copied block untouched. Alternating which coordinates are copied, or permuting them between layers, lets all coordinates be changed and interact across the stack.'
      ],formulas:['composition','chainDet','chainLogDensity'],
      check:['If generation first adds 1 and then multiplies by 2, how do you reverse it?','First divide by 2 to undo the last layer, then subtract 1 to undo the first.']}
    ]
  },
  {
    title:'Train toward the base and sample toward the data',
    context:'You have a batch of observed images and a flow with learnable parameters. During training, each image is mapped back so it can be scored under the model. During generation, the same fitted layers run the other way.',
    summary:'Training minimizes data NLL using the inverse and its volume correction. Sampling starts with fresh base noise and applies the generative map. Held-out scores compare density estimation under a shared protocol.',
    recall:'To compare two flows on one observation, multiply each recovered base density by its own inverse volume factor. The denser base point can give the lower data density.',
    steps:[
      {slide:25,end:26,title:'Fit the inverse on observed data',explain:[
        m`The [[25:training setup]] makes $U_\theta$ learnable. Its text-to-speech example motivates learning a relationship from input to output. In the unconditional MNIST model on the [[26:normalizing arrow]], you observe only the digit examples and choose a base density. There is no need to pair a particular digit with a predetermined Gaussian vector.`,
        m`Use one $\mathbf y$ at a time. Compute $V_\theta(\mathbf y)$, accumulate inverse log determinants for the volume correction, and update parameters to reduce negative log-likelihood. The simple base is fixed in this example. Two candidate maps can pull the same digit back to different points. Even if one reaches a denser base point, the volume adjustment can reverse their ranking. For a sanity check, imagine a small region around the observation and ask how much base probability its inverse contains.`,
        'As a supplement, digital images have discrete pixel values. A continuous flow’s density at one exact point differs from a pixel-bin probability. A method such as dequantization spreads discrete pixels into continuous bins during training to connect the two scoring conventions.'
      ],figure:{page:26,box:[7,29,84,65],caption:'Read the central arrow from the observed digits on the right to the base noise space on the left.'},
      check:['Do you need to supply a matching noise target for each training digit?','No. The current inverse computes its base point. The loss uses the base density at that point and the volume correction.']},
      {slide:27,end:28,title:'Generate samples and read the likelihood table',explain:[
        m`The [[27:generative arrow]] starts from fresh $\mathbf x$ sampled from the base and runs $U_\theta$. A determinant is needed to score density, while generation by itself only maps the sampled values forward.`,
        'The [[28:performance table]] compares held-out negative log-likelihood in bits per dimension, meaning the per-dimension score expressed in base-2 units. Lower is better for the reported density-estimation metric. Compare within one dataset column under the same scoring protocol and leave blank entries unranked.',
        'For example, on the displayed CIFAR-10 column RealNVP has 3.49 bits per dimension and Flow++ has 3.08. The table ranks this reported likelihood score. Sample quality, computational speed, and ease of inversion would need their own measurements.'
      ],formulas:['bitsPerDimension'],figure:{page:28,box:[16,20,68,73],caption:'Read down one dataset column. The scores compare negative log-likelihood per dimension for that dataset, and missing values indicate no reported result in the table.'},
      check:['Which number is better on the shown CIFAR-10 likelihood metric, 3.49 or 3.08?','3.08 bits per dimension. The metric is negative log-likelihood, so the smaller value is better.']},
      {slide:29,end:30,title:'Review what is exact and look up the original methods',explain:[
        'The [[29:summary]] brings together the base density, the bijective composition, and RealNVP. The transformation and density calculation are exact for the chosen model. The map is learned and can still approximate the target poorly. The speech waveform is an application illustration credited to WaveNet, which is an autoregressive model.',
        'The [[30:reading slide]] offers a flow-model tutorial. Further learning links to the reviews cited on the opening slide and to the construction in the original RealNVP paper.'
      ]}
    ]
  }
];

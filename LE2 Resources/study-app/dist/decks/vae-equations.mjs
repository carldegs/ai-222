const m = String.raw;

function equation(slide, title, tex, purpose, read, symbols, example, insight) {
  return {
    slide, formula:[title, tex, 'Source slide ' + slide + '.'],
    context:{purpose, read, symbols, example, insight}
  };
}

const x = [m`$\mathbf{x}$`,'Observed example, such as an image.'];
const z = [m`$\mathbf{z}$`,'Latent code for an example.'];
const p = [m`$P(\mathbf{z})$`,'Prior density for a code before seeing an image.'];
const pX = [m`$P_\theta(\mathbf{x})$`,'Marginal likelihood or density of the observation, called evidence.'];
const pGivenZ = [m`$P_\theta(\mathbf{x}\mid\mathbf{z})$`,'Decoder density at the observation given a code.'];
const pGivenX = [m`$P_\theta(\mathbf{z}\mid\mathbf{x})$`,'Exact model posterior.'];
const q = [m`$Q_\phi(\mathbf{z}\mid\mathbf{x})$`,'Encoder distribution approximating the model posterior.'];
const average = [m`$\mathbb E_Q$`,'Expectation over codes from the encoder for the given observation.'];
const kl = [m`$D_{\mathrm{KL}}(Q\Vert P)$`,'Average under Q of its log density minus the log density of P.'];
const bound = [m`$\mathcal B(\mathbf{x})$`,'The evidence lower bound (ELBO). This symbol names the lecture’s full expression.'];
const beta = [m`$\beta$`,'Weight placed on the prior KL cost.'];
const recon = [m`$\mathcal L_R$`,'Expected reconstruction negative log-likelihood.'];
const priorCost = [m`$\mathcal L_{\mathrm{KL}}$`,'Positive KL cost from the encoder to the prior.'];
const scale = [m`$\mu_j,\sigma_j$`,'Mean and positive standard deviation of coordinate j.'];
const norm = [m`$\mathcal N$`,'Gaussian distribution parameterized by mean and covariance.'];
const condition = [m`$c$`,'Known condition, such as a desired digit class.'];

export const vaeEquations = {
  marginal: equation(7, 'Marginalize the latent code', m`P_\theta(\mathbf{x})=\int P_\theta(\mathbf{x},\mathbf{z})\,d\mathbf{z}`,
    'Compute the evidence for an observation by accounting for every possible latent cause.',
    'Integrate the joint density over the code and keep the observation fixed.',
    [pX,[m`$P_\theta(\mathbf{x},\mathbf{z})$`,'Joint density of observation and code.'],z],
    m`In a discrete toy case, joint masses $1/8$ and $3/8$ for the same image give evidence $1/2$.`,
    'Only the latent variable is integrated. The resulting function is still a distribution over the observed values.'),
  joint: equation(9, 'Decoder–prior factorization of the joint', m`\begin{aligned}
    P_\theta(\mathbf{x},\mathbf{z})&=P_\theta(\mathbf{x}\mid\mathbf{z})P(\mathbf{z})\\
    P_\theta(\mathbf{x})&=\int P_\theta(\mathbf{x}\mid\mathbf{z})P(\mathbf{z})\,d\mathbf{z}
    \end{aligned}`,
    'Build the likelihood of an image from the generative story.',
    'Multiply the likelihood at each code by its prior. Integrate those products to forget the code.',
    [pX,pGivenZ,p,z],
    m`In a two-code example with equally likely codes and image likelihoods $1/4$ and $3/4$, the evidence is $(1/2)(1/4)+(1/2)(3/4)=1/2$.`,
    'The joint is given by the two model factors. Summing or integrating those products can remain difficult.'),
  bayes: equation(9, 'Bayes’ rule for the model posterior', m`P_\theta(\mathbf{z}\mid\mathbf{x})=
    \frac{P_\theta(\mathbf{x}\mid\mathbf{z})P(\mathbf{z})}{P_\theta(\mathbf{x})}`,
    'Turn prior plausibility into plausibility after observing the image.',
    'Divide the joint mass or density by the total mass or density of the observation.',
    [pGivenX,pGivenZ,p,pX],
    m`A prior of $1/2$ and likelihood $3/4$ give joint mass $3/8$. With evidence $1/2$, the posterior for this code is $3/4$.`,
    'An exact posterior requires the evidence in the denominator. The variational encoder replaces direct evaluation of that posterior.'),
  encoder: equation(11, 'Diagonal Gaussian variational encoder', m`Q_\phi(\mathbf{z}\mid\mathbf{x})
    =\mathcal N\!\left(\mathbf{z};\boldsymbol\mu(\mathbf{x}),\operatorname{diag}(\boldsymbol\sigma(\mathbf{x})^2)\right)`,
    'Select a tractable family for the approximate posterior.',
    'Predict a mean and a standard deviation for each coordinate. Square the latter to construct the diagonal covariance.',
    [q,norm,[m`$\boldsymbol\mu(\mathbf{x})$`,'Vector of encoder means.'],[m`$\boldsymbol\sigma(\mathbf{x})^2$`,'Vector of variances obtained by squaring standard deviations componentwise.'],[m`$\operatorname{diag}$`,'Places the given entries along the covariance diagonal.']],
    m`Means $(1,0)$ and standard deviations $(2,1/2)$ give covariance entries $4$ and $1/4$ on the diagonal.`,
    'The coordinates are independent within this Gaussian for a fixed observation.'),
  posteriorKL: equation(13, 'ELBO step 1 · Define the posterior KL', m`D_{\mathrm{KL}}\!\left(Q_\phi\Vert P_\theta(\cdot\mid\mathbf{x})\right)
    =\mathbb E_Q\!\left[\log\frac{Q_\phi(\mathbf{z}\mid\mathbf{x})}{P_\theta(\mathbf{z}\mid\mathbf{x})}\right]`,
    'Express the gap between the approximate encoder and the true model posterior.',
    'Average the log density ratio under the encoder distribution.',
    [kl,q,pGivenX,average],
    m`For two discrete codes, if both distributions give masses $(1/2,1/2)$, each log ratio is $\log 1=0$ and KL is $0$.`,
    'KL is directional. Nonnegativity gives the lower bound after the algebra below.'),
  logBayes: equation(13, 'ELBO step 2 · Take logs of Bayes’ rule', m`\begin{aligned}
    \log P_\theta(\mathbf{z}\mid\mathbf{x})
    =&\ \log P_\theta(\mathbf{x}\mid\mathbf{z})\\
     &+\log P(\mathbf{z})-\log P_\theta(\mathbf{x})
    \end{aligned}`,
    'Rewrite the posterior log density with terms from the generative model.',
    'Turn the joint’s product into two added logs and turn the evidence denominator into a subtracted log.',
    [pGivenX,pGivenZ,p,pX],
    m`With likelihood $3/4$, prior $1/2$, and evidence $1/2$, the last two logs cancel, leaving $\log(3/4)$.`,
    'Work where the ratios are defined. In this step the evidence is constant for the given observation.'),
  expandKL: equation(13, 'ELBO step 3 · Substitute and move out the evidence', m`\begin{aligned}
    D_{\mathrm{KL}}\!\left(Q_\phi\Vert P_\theta(\cdot\mid\mathbf{x})\right)
    =&\ \mathbb E_Q[\log Q_\phi(\mathbf{z}\mid\mathbf{x})-\log P(\mathbf{z})]\\
     &-\mathbb E_Q[\log P_\theta(\mathbf{x}\mid\mathbf{z})]+\log P_\theta(\mathbf{x})
    \end{aligned}`,
    'Expose the evidence and the two expectations in the starting posterior gap.',
    'Subtract the expanded posterior log inside the KL. Pull the code-independent log evidence out of the average.',
    [q,pGivenZ,p,pX,average],
    m`If the evidence is $1/2$, every term in the average carries the same $+\log(1/2)$. Its expected contribution is just $+\log(1/2)$.`,
    'The first expected log difference is a KL to the prior. The posterior remains the second argument of the whole left-side KL.'),
  boundIdentity: equation(14, 'ELBO step 4 · Name the bound and its gap', m`\begin{aligned}
    \mathcal B(\mathbf{x})&=\log P_\theta(\mathbf{x})
      -D_{\mathrm{KL}}\!\left(Q_\phi\Vert P_\theta(\cdot\mid\mathbf{x})\right)\\
    &\leq \log P_\theta(\mathbf{x})
    \end{aligned}`,
    'Interpret what the ELBO measures relative to the evidence.',
    'Subtract the posterior KL from the log evidence. A nonnegative gap makes the result a lower bound.',
    [bound,pX,kl,pGivenX,q],
    m`A log evidence of $-3$ and posterior KL of $1$ put the ELBO at $-4$. With gap $0$ it equals $-3$.`,
    'Exact posterior matching gives equality. Joint training can change the evidence itself.'),
  elbo: equation(14, 'ELBO step 5 · Use reconstruction minus prior KL', m`\begin{aligned}
    \mathcal B(\mathbf{x})
    =&\ \mathbb E_Q[\log P_\theta(\mathbf{x}\mid\mathbf{z})]\\
     &-D_{\mathrm{KL}}\!\left(Q_\phi(\mathbf{z}\mid\mathbf{x})\Vert P(\mathbf{z})\right)
    \end{aligned}`,
    'Compute the form of the ELBO used for training without directly evaluating the true posterior.',
    'Take the expected decoder log-likelihood and subtract the encoder-to-prior divergence.',
    [bound,average,pGivenZ,q,p,kl],
    m`Expected decoder log-likelihood $-4$ and prior KL $1$ give ELBO $-4-1=-5$.`,
    'This is the same quantity as the evidence minus the posterior gap, reached by moving terms and recognizing the expected log ratio to the prior.'),
  reconLoss: equation(16, 'Reconstruction loss from the decoder', m`\mathcal L_R=-\mathbb E_Q[\log P_\theta(\mathbf{x}\mid\mathbf{z})]`,
    'Turn a decoder fit score into a cost to minimize.',
    'Average the negative observation log-likelihood across codes from the encoder.',
    [recon,average,pGivenZ],
    m`Two equally weighted sampled log-likelihoods $-2$ and $-4$ give a reconstruction-cost estimate of $3$.`,
    'The distribution specified by the decoder determines the loss on the observed pixels.'),
  gaussianRecon: equation(16, 'Gaussian likelihood gives squared error', m`\begin{aligned}
    P_\theta(\mathbf{x}\mid\mathbf{z})&=\mathcal N(\mathbf{x};\mathbf{a}_\theta(\mathbf z),s^2I)\\
    -\log P_\theta(\mathbf{x}\mid\mathbf{z})&=\frac{\|\mathbf{x}-\mathbf a_\theta(\mathbf z)\|^2}{2s^2}+C
    \end{aligned}`,
    'Obtain the reconstruction cost for independent Gaussian pixel errors with fixed variance.',
    'Taking the negative log removes the exponential and leaves a scaled sum of squared residuals plus a constant.',
    [x,z,[m`$\mathbf a_\theta(\mathbf z)$`,'Decoder mean image.'],[m`$s^2$`,'Fixed variance shared by output coordinates.'],[m`$C$`,'Normalizing constant after taking the negative log, independent of the learned mean.']],
    m`For a two-pixel residual $(1,-2)$ and $s^2=1$, the part that depends on the decoder mean is $(1+4)/2=5/2$.`,
    'Dropping C preserves the optimizing parameters. Dividing the squared sum by the pixel count changes its scaling relative to the other loss term.'),
  bernoulliRecon: equation(16, 'Bernoulli likelihood gives binary cross-entropy', m`\begin{aligned}
    -\log P_\theta(\mathbf{x}\mid\mathbf{z})
    &=-\sum_i\left[x_i\log a_i+(1-x_i)\log(1-a_i)\right]
    \end{aligned}`,
    'Score a reconstruction when the decoder gives independent binary pixel probabilities.',
    'For each pixel take the negative log of the probability of the observed value, then sum.',
    [[m`$x_i$`,'Observed binary pixel, encoded as zero or one.'],[m`$a_i$`,'Decoder probability that pixel i is one, for the given code.'],[m`$1-a_i$`,'Decoder probability that pixel i is zero.']],
    m`An observed zero with $a_i=3/4$ contributes $-\log(1/4)=\log 4$.`,
    'A decoder’s distribution is a modeling assumption. This card states the Bernoulli convention explicitly.'),
  gaussianRatio: equation(17, 'Gaussian KL step 1 · Form the log density ratio', m`\begin{aligned}
    \log\frac{Q_j(z_j)}{P_j(z_j)}
     &=-\log\sigma_j-\frac{(z_j-\mu_j)^2}{2\sigma_j^2}+\frac{z_j^2}{2}
    \end{aligned}`,
    'Begin the analytic KL calculation for one coordinate.',
    'Subtract the standard normal log density from the encoder log density. Their shared Gaussian constants cancel.',
    [[m`$Q_j,P_j$`,'One-coordinate encoder Gaussian and standard normal prior.'],[m`$z_j$`,'Coordinate whose densities are compared.'],scale],
    m`If $\mu_j=0$ and $\sigma_j=1$, the two squared terms cancel at every $z_j$.`,
    'The remaining normalizer is minus log standard deviation, a term that matters because the encoder predicts it.'),
  gaussianMoments: equation(17, 'Gaussian KL step 2 · Average under the encoder', m`\begin{aligned}
    \mathbb E_Q[(z_j-\mu_j)^2]&=\sigma_j^2\\
    \mathbb E_Q[z_j^2]&=\sigma_j^2+\mu_j^2
    \end{aligned}`,
    'Evaluate both squared terms in the log ratio using mean and variance.',
    'The first moment shown is variance by definition. The second adds the square of the mean, from expanding the centered square.',
    [average,[m`$z_j$`,'One coordinate sampled from the encoder.'],scale],
    m`Mean $1$ and standard deviation $2$ give expected centered square $4$ and expected uncentered square $5$.`,
    'The expected value of minus the centered square divided by twice the variance is minus one half.'),
  gaussianKL: equation(17, 'Gaussian KL step 3 · Sum over coordinates', m`\begin{aligned}
    D_{\mathrm{KL}}(Q_j\Vert P_j)&=-\log\sigma_j-\tfrac12+\tfrac12(\sigma_j^2+\mu_j^2)\\
    \mathcal L_{\mathrm{KL}}&=\tfrac12\sum_{j=1}^{J}
      \left[\mu_j^2+\sigma_j^2-1-\log(\sigma_j^2)\right]
    \end{aligned}`,
    'Compute the positive prior KL for a diagonal Gaussian encoder and standard normal prior.',
    'Insert the two expectations, write twice log standard deviation as log variance, then sum independent coordinate divergences.',
    [priorCost,[m`$Q_j,P_j$`,'Coordinate encoder and prior distributions.'],scale,[m`$J$`,'Latent dimension.']],
    m`One coordinate with $\mu_j=2$ and $\sigma_j=1$ contributes $(4+1-1-\log 1)/2=2$.`,
    'Slide 17 presents the negative of the final cost. Matching the standard normal makes the positive cost zero.'),
  vaeLoss: equation(18, 'Negative ELBO training loss', m`\mathcal L_{\mathrm{VAE}}=\mathcal L_R+\mathcal L_{\mathrm{KL}}=-\mathcal B(\mathbf{x})`,
    'Switch from maximizing the bound to minimizing the equivalent cost.',
    'Negate the ELBO. The reconstruction term changes sign and the prior KL becomes a positive cost.',
    [recon,priorCost,bound],
    m`A reconstruction cost of $4$ plus a prior cost of $1$ gives a loss of $5$ and an ELBO of $-5$.`,
    'This equality uses the reconstruction negative log-likelihood with the same overall reduction as the bound.'),
  sample: equation(21, 'Gaussian reparameterization', m`\boldsymbol\epsilon\sim\mathcal N(\mathbf{0},I),\qquad
    \mathbf z=\boldsymbol\mu+\boldsymbol\sigma\odot\boldsymbol\epsilon`,
    'Generate a sample from the encoder Gaussian through a differentiable transformation.',
    'Draw unit Gaussian noise, scale each coordinate by its standard deviation, then shift it by its mean.',
    [z,[m`$\boldsymbol\epsilon$`,'Parameter-independent standard normal noise vector.'],[m`$\boldsymbol\mu,\boldsymbol\sigma$`,'Vectors of encoder means and standard deviations.'],[m`$\odot$`,'Elementwise multiplication.']],
    m`With $\mu=2$, $\sigma=1/2$, and $\epsilon=-2$, the sample is $2+(1/2)(-2)=1$.`,
    'This transformed noise has the same Gaussian mean and variance as direct sampling from the encoder.'),
  sampleGradients: equation(22, 'Local derivatives of the sampled coordinate', m`\frac{\partial z_j}{\partial\mu_j}=1,\qquad
    \frac{\partial z_j}{\partial\sigma_j}=\epsilon_j`,
    'Follow the decoder’s reconstruction gradient back into the encoder on a single forward draw.',
    'Holding the draw fixed, the coefficient on the mean is one and the coefficient on the standard deviation is the noise.',
    [[m`$z_j$`,'Sampled code coordinate.'],scale,[m`$\epsilon_j$`,'Fixed noise value for this backward pass.']],
    m`At $\epsilon_j=-2$, a one-unit increase in $\sigma_j$ lowers $z_j$ by two. The derivative with respect to $\mu_j$ stays one.`,
    'Multiply each local derivative by the upstream derivative of the loss with respect to the sampled code.'),
  generate: equation(23, 'Unconditional decoder generation', m`\mathbf z\sim P(\mathbf z)=\mathcal N(\mathbf{0},I),\qquad
    \tilde{\mathbf x}\sim P_\theta(\mathbf{x}\mid\mathbf z)`,
    'Generate an image without conditioning on an input example.',
    'Draw a latent vector from the chosen prior and then use its decoder distribution.',
    [z,p,pGivenZ,[m`$\tilde{\mathbf x}$`,'Generated observation from the decoder.']],
    m`For a two-dimensional sampled code $(1,-1)$, the decoder takes those coordinates directly to specify an output distribution.`,
    'The standard Gaussian prior for generation is distinct from the learned encoder distribution used for reconstruction of an observed input.'),
  conditionalBound: equation(30, 'Conditional ELBO', m`\begin{aligned}
    \mathcal B(\mathbf{x},c)
     =&\ \mathbb E_{Q_\phi(\mathbf z\mid\mathbf{x},c)}[\log P_\theta(\mathbf{x}\mid\mathbf z,c)]\\
      &-D_{\mathrm{KL}}\!\left(Q_\phi(\mathbf z\mid\mathbf{x},c)\Vert P(\mathbf z\mid c)\right)
    \end{aligned}`,
    'Train a model that generates outputs given known information.',
    'Score the observed image given both code and condition, then subtract the KL against the prior appropriate for that condition.',
    [x,z,condition,[m`$\mathcal B(\mathbf{x},c)$`,'Lower bound on conditional log evidence.'],[m`$Q_\phi(\mathbf z\mid\mathbf{x},c)$`,'Encoder sees the observed pair.'],[m`$P(\mathbf z\mid c)$`,'Prior used for the supplied condition.']],
    m`At $c=7$, expected log-likelihood $-2$ and prior KL $1/2$ give a conditional ELBO of $-5/2$.`,
    'The posterior gap has the same role with the true conditional posterior in its second argument.'),
  conditionalGenerate: equation(30, 'Generate from a given condition', m`\mathbf z\sim P(\mathbf z\mid c),\qquad
    \tilde{\mathbf x}\sim P_\theta(\mathbf{x}\mid\mathbf z,c)`,
    'Generate a new observation that follows a supplied condition.',
    'Choose the condition, draw a code from its prior, then decode from the pair.',
    [z,condition,[m`$P(\mathbf z\mid c)$`,'Prior, standard Gaussian for all conditions in the lecture example.'],[m`$P_\theta(\mathbf{x}\mid\mathbf z,c)$`,'Decoder distribution given the latent vector and condition.'],[m`$\tilde{\mathbf x}$`,'Generated observation.']],
    m`To generate a digit 7, choose $c=7$, draw a Gaussian code, and pass both to the decoder.`,
    'Holding the condition constant across multiple samples lets you inspect variation within that class.'),
  betaLoss: equation(36, 'β-VAE loss', m`\mathcal L_{\beta\text{-}\mathrm{VAE}}=\mathcal L_R+\beta\,\mathcal L_{\mathrm{KL}}`,
    'Change how much the objective charges for departure from the prior.',
    'Add the reconstruction cost to beta times the positive prior KL.',
    [recon,priorCost,beta],
    m`With $\mathcal L_R=2$ and $\mathcal L_{\mathrm{KL}}=1/2$, loss is $5/2$ at $\beta=1$ and $4$ at $\beta=4$.`,
    'These calculations compare fixed costs. In a trained model both costs can change when beta is changed and the model is refitted.')
};

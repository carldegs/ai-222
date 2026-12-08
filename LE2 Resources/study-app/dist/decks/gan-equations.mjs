const m = String.raw;

function equation(slide, title, tex, purpose, read, symbols, example, insight) {
  return {slide, formula:[title, tex, 'Source slide ' + slide + '.'], context:{purpose, read, symbols, example, insight}};
}

const observed = [m`$\mathbf{x}$`,'Real observed image.'];
const noise = [m`$\mathbf{z}$`,'Noise vector drawn from a simple distribution.'];
const realScore = [m`$D(\cdot)$`,'Discriminator probability that its input is real.'];
const fake = [m`$G(\mathbf z)$`,'Generated image from the noise vector.'];
const fakeScore = [m`$s=D(G(\mathbf z))$`,'Probability of real assigned to a generated image.'];
const pd = [m`$p_{\mathrm{data}}$`,'True data distribution.'];
const pg = [m`$p_G$`,'Distribution of generated images.'];
const weights = [m`$\theta^{(D)},\theta^{(G)}$`,'Discriminator and generator parameters.'];
const model = [m`$p_{\mathrm{model}}(\mathbf x;\theta)$`,'Mass or density assigned by an explicit model with parameters θ.'];
const scores = [m`$\mathbb E_{\mathrm r},\mathbb E_{\mathrm f}$`,'Average over matched real image–label pairs and over noise–requested-label pairs, respectively.'];
const labels = [m`$\mathbf y,\mathbf y'$`,'Condition on the real and generated branch, respectively.'];

export const ganEquations = {
  likelihood: equation(12,'IID training-set likelihood',m`L(\theta)=\prod_{i=1}^{m}p_{\mathrm{model}}(\mathbf x^{(i)};\theta)`,
    'Score the observed training examples under an explicit likelihood model.',
    'Multiply one probability mass or density per observed example, assuming independent draws from the same model.',
    [model,[m`$\mathbf x^{(i)}$`,'The ith training example.'],[m`$m$`,'Number of training examples.'],[m`$L(\theta)$`,'Joint likelihood of the observations as a function of parameters.']],
    m`Two observed outcomes with model masses $1/2$ and $1/4$ give joint likelihood $(1/2)(1/4)=1/8$.`,
    'The game between G and D does not require evaluating an explicit density for samples from G.'),
  logLikelihood: equation(12,'From likelihood product to log-likelihood sum',m`\begin{aligned}
    \theta^*&=\arg\max_\theta L(\theta)\\
    &=\arg\max_\theta\log L(\theta)\\
    &=\arg\max_\theta\sum_{i=1}^{m}\log p_{\mathrm{model}}(\mathbf x^{(i)};\theta)
    \end{aligned}`,
    'Rewrite maximum likelihood in a form that adds contributions from examples.',
    'Maximize the same likelihood ordering after taking its increasing logarithm. Expand the log of the product into a sum.',
    [model,[m`$\theta^*$`,'A maximizing parameter choice.'],[m`$\arg\max$`,'The argument at which the objective is largest.'],[m`$L(\theta)$`,'Training-set likelihood.']],
    m`Masses $1/2$ and $1/4$ give $\log(1/8)=\log(1/2)+\log(1/4)=-3\log 2$.`,
    'The likelihood and log-likelihood have different values and share optimizing parameters.'),
  forwardKL: equation(14,'Forward KL separates a data-only term',m`\begin{aligned}
    D_{\mathrm{KL}}(p_{\mathrm{data}}\Vert p_{\mathrm{model}})
      &=\mathbb E_{\mathrm{data}}\!\left[\log\frac{p_{\mathrm{data}}}{p_{\mathrm{model}}}\right]\\
      &=\mathbb E_{\mathrm{data}}[\log p_{\mathrm{data}}]
       -\mathbb E_{\mathrm{data}}[\log p_{\mathrm{model}}]
    \end{aligned}`,
    'Identify which term can change when fitting model parameters.',
    'Average the log ratio under the data. Expand the ratio into a difference of logs.',
    [pd,model,[m`$\mathbb E_{\mathrm{data}}$`,'Expectation over the data distribution.'],[m`$D_{\mathrm{KL}}$`,'Directional divergence.']],
    m`If data and model both assign $(1/2,1/2)$ to two outcomes, each ratio is $1$ and KL is $0$.`,
    'Only the last expectation depends on the model. This decomposition assumes the quantities are finite and uses a common mass or density convention.'),
  empiricalAverage: equation(14,'Estimate the data expectation from examples',m`\mathbb E_{\mathrm{data}}[\log p_{\mathrm{model}}(\mathbf x;\theta)]
    \ \approx\ \frac1m\sum_{i=1}^m\log p_{\mathrm{model}}(\mathbf x^{(i)};\theta)`,
    'Use observed samples to estimate the population log-likelihood objective.',
    'Replace the data average with the sample average. For discrete outcomes, this is exactly the expectation under their empirical frequencies.',
    [model,[m`$\mathbb E_{\mathrm{data}}$`,'Expectation under the unknown true distribution.'],[m`$m$`,'Number of observations, counting repeats.']],
    m`If the observed masses are $1/4,1/4,1/2$, their average log-likelihood is $(-2-2-1)(\log 2)/3=-5\log 2/3$.`,
    'The finite point-mass training distribution and a continuous density do not have a finite forward KL. The sample mean still estimates the population expected log-density.'),
  mapping: equation(17,'Noise, fake image, and real score',m`\mathbf z \longmapsto G(\mathbf z) \longmapsto D(G(\mathbf z))`,
    'Trace a generated example through both differentiable networks.',
    'Draw noise, produce an image, then score that image with the discriminator.',
    [noise,fake,realScore,weights],
    m`If $D(G(\mathbf z))=1/4$, the score for real is $1/4$ and the complementary score for fake is $3/4$.`,
    'The fake score depends on both sets of parameters. Each update changes only the designated set.'),
  bce: equation(18,'Binary cross-entropy for one real-or-fake decision',m`\ell(t,s)=-t\log s-(1-t)\log(1-s)`,
    'Score one prediction for a binary target using the probability of the requested label.',
    'Use the first log for target one and the complementary log for target zero.',
    [[m`$t$`,'Binary training target for this update.'],[m`$s$`,'Predicted probability of the real label.'],[m`$\ell$`,'Single-example binary cross-entropy.']],
    m`At $s=1/4$, target zero costs $-\log(3/4)$ and target one costs $-\log(1/4)=\log4$.`,
    'This score is a loss, so smaller is better for the model whose parameters are being updated.'),
  discriminator: equation(18,'Discriminator loss on real and fake groups',m`\begin{aligned}
    \mathcal L^{(D)}=&-\mathbb E_{\mathbf x\sim p_{\mathrm{data}}}\log D(\mathbf x)\\
    &-\mathbb E_{\mathbf z}\log[1-D(G(\mathbf z))]
    \end{aligned}`,
    'Train the discriminator to distinguish known real images from generated ones.',
    'Average real-target losses over real samples and fake-target losses over generated samples, then add.',
    [observed,noise,realScore,fake,weights],
    m`If a real image scores $1/2$ and a fake scores $1/2$, the two-term loss is $2\log2$.`,
    'This is the sum of the two group means as written on the slide. Averaging the groups with equal weight rescales it by one half.'),
  generator: equation(18,'Non-saturating generator loss',m`\mathcal L^{(G)}=-\mathbb E_{\mathbf z}\log D(G(\mathbf z))`,
    'Train G to make the discriminator score generated samples as real.',
    'Treat the generated example as target one inside BCE. Average the negative log real score over noise draws.',
    [noise,fake,fakeScore,[m`$\mathcal L^{(G)}$`,'Generator’s non-saturating loss.']],
    m`For a fake score of $1/4$, the loss is $\log4$. Raising the score to $1/2$ lowers the loss to $\log2$.`,
    'There are no real-image terms in this generator loss.'),
  minimax: equation(18,'Original minimax generator objective',m`\mathcal L^{(G)}_{\rm mm}=\mathbb E_{\mathbf z}\log[1-D(G(\mathbf z))]`,
    'Compare the lecture’s generator objective with a supplement from the original minimax game.',
    'When minimizing over G with D fixed, keep only the game’s fake log term. The real term is independent of G.',
    [noise,fakeScore,[m`$\mathcal L^{(G)}_{\rm mm}$`,'Original minimax generator objective with fixed D.']],
    m`At $s=1/4$, this gives $\log(3/4)$. Raising the score to $1/2$ gives $\log(1/2)$, a lower value.`,
    'Both objectives push the fake’s real score up, with different gradient magnitudes.'),
  sigmoidSlope: equation(18,'Sigmoid slope at the discriminator logit',m`s=\frac{1}{1+e^{-a}},\qquad\frac{ds}{da}=s(1-s)`,
    'Relate a discriminator probability to the real-or-fake score before sigmoid.',
    'The sigmoid maps a real-valued logit to a probability. Differentiating gives the probability times its complement.',
    [[m`$a$`,'Real-valued score, or logit, before sigmoid.'],[m`$s$`,'Discriminator probability of real.']],
    m`At logit $a=0$, $s=1/2$ and the slope is $1/4$.`,
    'Use this slope with the derivative of each log loss to compare their effect at the pre-sigmoid score.'),
  gameSlopes: equation(18,'Generator logit gradients under the two objectives',m`\begin{aligned}
    \frac{d[-\log s]}{da}&=-\frac{1}{s}\,s(1-s)=s-1\\
    \frac{d[\log(1-s)]}{da}&=-\frac{1}{1-s}\,s(1-s)=-s
    \end{aligned}`,
    'Compare the strength of the two local generator signals on a generated image.',
    'Multiply the loss derivative with respect to probability by the sigmoid derivative with respect to logit.',
    [[m`$a$`,'Discriminator logit for the generated image.'],fakeScore],
    m`For $s=1/8$, the non-saturating slope is $-7/8$ while the original minimax slope is $-1/8$.`,
    'Both slopes favor increasing the fake logit under gradient descent. Near s = 0, the non-saturating local slope has larger magnitude.'),
  pointwise: equation(19,'Derive the discriminator optimum at a point',m`\frac{d}{ds}
    [p_{\mathrm{data}}(\mathbf x)\log s+p_G(\mathbf x)\log(1-s)]
    =\frac{p_{\mathrm{data}}(\mathbf x)}{s}-\frac{p_G(\mathbf x)}{1-s}`,
    'Find the best discriminator score for one input under equal weighting of real and fake origins.',
    'Maximize the negative of the discriminator loss at the point. Take the derivative, keeping the two distributions fixed.',
    [observed,pd,pg,[m`$s$`,'Candidate real score assigned to this point.']],
    m`With masses $1/4$ and $1/4$, the two derivative terms cancel at $s=1/2$.`,
    'For positive masses the objective is concave and the maximizing derivative is zero.'),
  optimalD: equation(19,'Optimal discriminator with a fixed generator',m`\begin{aligned}
    p_{\mathrm{data}}(\mathbf x)(1-s)&=p_G(\mathbf x)s\\
    D^*(\mathbf x)&=\frac{p_{\mathrm{data}}(\mathbf x)}{p_{\mathrm{data}}(\mathbf x)+p_G(\mathbf x)}
    \end{aligned}`,
    'Compute the ideal real score in the original game under equal group weighting.',
    'Set the pointwise derivative to zero, multiply through by the two denominators, and solve for the score.',
    [observed,pd,pg,[m`$s$`,'Candidate real score.'],[m`$D^*$`,'Optimal discriminator score in the ideal unconstrained setting.']],
    m`At one input, real mass $3/4$ and generated mass $1/4$ give optimal score $3/4$.`,
    'Use the ratio where the combined mass or density is positive. If precisely one density is zero, the optimum is the corresponding boundary score.'),
  gradient: equation(23,'Generator gradient through a frozen discriminator',m`\nabla_{\theta^{(G)}}\ell=
    \left(\frac{\partial\mathbf x'}{\partial\theta^{(G)}}\right)^{\mathsf T}
    \nabla_{\mathbf x'}D(\mathbf x')\,\frac{d\ell}{ds}`,
    'Locate the derivative needed to update G during its training phase.',
    'Differentiate the loss through the real score, then the discriminator’s input image, and then the generator weights.',
    [[m`$\mathbf x'=G(\mathbf z)$`,'Generated image.'],[m`$s=D(\mathbf x')$`,'Its discriminator probability of real.'],[m`$\ell$`,'Per-sample generator loss.'],[m`$\theta^{(G)}$`,'Parameters being updated.']],
    m`For a scalar path, if the loss slope is $-2$, D has input slope $1/4$, and G has weight slope $2$, the result is $-1$.`,
    'The product includes D’s input derivative. No discriminator parameter update is required.'),
  generatorShape: equation(24,'DCGAN feature map and output sizes',m`\begin{aligned}
    n_{\rm dense}&=7\cdot7\cdot128=6272\\
    (7,7,128)&\to(14,14,128)\to(28,28,64)\to(28,28,1)
    \end{aligned}`,
    'Count the values after the generator dense layer and trace the intended spatial size changes.',
    'Reshape to height, width, and channels. The two stride-two transposed convolutions double height and width with the intended padding.',
    [[m`$n_{\rm dense}$`,'Number of fully connected outputs before the reshape.'],['Channels','Feature values per spatial location. The last layer uses one grayscale channel.']],
    m`The $14\times14\times128$ feature map has four times as many entries as $7\times7\times128$.`,
    'The diagram specifies stride and output channels. The doubling shown also assumes compatible padding.'),
  conditionalD: equation(27,'Conditional discriminator loss',m`\begin{aligned}
    \mathcal L^{(D)}
    =&-\mathbb E_{\mathrm r}\log D(\mathbf x\mid\mathbf y)\\
     &-\mathbb E_{\mathrm f}\log[1-D(G(\mathbf z\mid\mathbf y')\mid\mathbf y')]
    \end{aligned}`,
    'Train D to judge authenticity using a condition paired with each image.',
    'Score real images with their dataset labels. Score generated images with the labels used to create them.',
    [observed,noise,labels,scores,realScore],
    m`A real pair scored $1/2$ and a fake pair scored $3/4$ give loss $-\log(1/2)-\log(1/4)=3\log2$.`,
    'The condition and the binary loss target are separate. The fake branch still uses target zero.'),
  conditionalG: equation(27,'Conditional non-saturating generator loss',m`\mathcal L^{(G)}=-\mathbb E_{\mathrm f}\log D(G(\mathbf z\mid\mathbf y')\mid\mathbf y')`,
    'Train G to pass as real for the requested condition.',
    'Generate an image from noise and a condition, score it with D using that same condition, and take the negative log.',
    [noise,labels,scores,realScore],
    m`With requested digit 7 and paired real score $1/8$, the generator loss is $\log8=3\log2$.`,
    'Changing the condition supplied to D would change which pair the objective rewards.'),
  conditionShape: equation(30,'Concatenate the latent vector and class condition',m`\dim([\mathbf z;\mathbf y'])=\dim(\mathbf z)+\dim(\mathbf y')=100+10=110`,
    'Count the generator inputs in the Keras conditional example.',
    'Append the requested class vector to the noise vector before the generator dense layer.',
    [noise,labels,[m`$[\mathbf z;\mathbf y']$`,'Concatenation of the noise and one-hot label.']],
    m`Requesting digit zero changes which label entry is one. The concatenated input still has $110$ entries.`,
    'The discriminator takes the label as an image-sized feature map and concatenates it with the image along channels.')
};

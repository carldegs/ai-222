const m = String.raw;
const solve = (text, math) => ({text, math});
const posterior = m`P_\theta(z\mid x)=\frac{P_\theta(x\mid z)P(z)}{P_\theta(x)}`;
const evidence = m`P_\theta(x)=\sum_z P_\theta(x\mid z)P(z)`;
const gap = m`\mathcal B(x)=\log P_\theta(x)-D_{\mathrm{KL}}(Q_\phi\Vert P_\theta(\cdot\mid x))`;
const bce = m`L_{\mathrm{BCE}}=-\sum_i[x_i\log a_i+(1-x_i)\log(1-a_i)]`;
const kl = m`\mathcal L_{\mathrm{KL}}=\frac12\sum_j[\mu_j^2+\sigma_j^2-1-\log(\sigma_j^2)]`;
const sample = m`z_j=\mu_j+\sigma_j\epsilon_j`;
const loss = m`\mathcal L_{\mathrm{VAE}}=\mathcal L_R+\mathcal L_{\mathrm{KL}}`;
const betaLoss = m`\mathcal L_{\beta\text{-}\mathrm{VAE}}=\mathcal L_R+\beta\mathcal L_{\mathrm{KL}}`;

export const examples = [
  {
    slide:9, discussion:9, title:'Normalize two possible latent causes', kind:'Bayesian inference',
    problem:m`Let the prior be uniform over codes $A$ and $B$. The likelihood of observed $x$ is $1/2$ under $A$ and $1/4$ under $B$. Compute the evidence and $P_\theta(A\mid x)$.`,
    hint:'Compute one joint weight per code, add the weights, then normalize.',
    solution:[
      solve('Sum the two joint weights for the image.',evidence),
      solve('Each likelihood is multiplied by its prior weight of one half.',m`P_\theta(x)=\tfrac12\cdot\tfrac12+\tfrac14\cdot\tfrac12=\tfrac14+\tfrac18=\tfrac38`),
      solve('The normalized weight for A divides its joint by the total.',m`P_\theta(A\mid x)=\frac{1/4}{3/8}=\tfrac23`)
    ],
    takeaway:'The posterior reweights prior plausibility using the observed image.',
    trap:'The joint weight for A is one quarter. Normalization turns that weight into the posterior.',
    practice:{
      problem:'Swap the likelihoods for A and B. What happens to the evidence and to the posterior for A?',
      solution:[solve('The evidence sums the same two terms.',m`P_\theta(x)=\tfrac18+\tfrac14=\tfrac38`),solve('A now has the smaller joint weight.',m`P_\theta(A\mid x)=\frac{1/8}{3/8}=\tfrac13`)]
    }
  },
  {
    slide:14, discussion:14, title:'Recover the posterior gap from two scores', kind:'ELBO',
    problem:'A model has log evidence −3. Under its encoder, the expected decoder log-likelihood is −4 and KL to the prior is 1. Compute the ELBO and the posterior KL.',
    hint:'First use the trainable side, then compare the bound to the log evidence.',
    solution:[
      solve('Use the encoder-to-prior cost to evaluate the bound.',m`\mathcal B=\mathbb E_Q[\log P_\theta(\mathbf{x}\mid\mathbf{z})]-\mathcal L_{\mathrm{KL}}=-4-1=-5`),
      solve('Move the posterior KL to the other side of the evidence equation.',m`D_{\mathrm{KL}}(Q_\phi\Vert P_\theta(\cdot\mid\mathbf{x}))=\log P_\theta(\mathbf{x})-\mathcal B`),
      solve('Substitute the model evidence and the bound you just obtained.',m`D_{\mathrm{KL}}=-3-(-5)=2`)
    ],
    takeaway:'Prior KL appears in the training calculation. Posterior KL is the gap between that result and the evidence.',
    trap:'The model’s two KL values can differ because they compare the encoder to different distributions.',
    practice:{
      problem:'The log evidence and expected reconstruction score stay fixed, but prior KL is zero. Find the new ELBO and posterior gap.',
      solution:[solve('Evaluate the bound.',m`\mathcal B=-4-0=-4`),solve('Compare to log evidence.',m`D_{\mathrm{KL}}=-3-(-4)=1`)]
    }
  },
  {
    slide:16, discussion:16, title:'Score binary pixels under a decoder', kind:'Reconstruction likelihood',
    problem:m`The observed pixels are $(1,0)$ and the decoder gives probabilities $(1/2,3/4)$ for pixel value one. Compute the summed reconstruction negative log-likelihood for this code.`,
    hint:'For the zero pixel, use one minus the model’s probability of one.',
    solution:[
      solve('Use the summed binary cross-entropy for independent pixels.',bce),
      solve('The probabilities of the actual observations are one half and one quarter.',m`L=-\log(1/2)-\log(1/4)`),
      solve('Combine the terms using powers of two.',m`L=\log 2+\log4=3\log2`)
    ],
    takeaway:'The decoder score uses the probability assigned to the observed pixel value.',
    trap:'Using three quarters for the observed zero would score the opposite value.',
    practice:{
      problem:m`What is the score if the observed pixels are both one and the decoder gives probability $1/2$ of one at each?`,
      solution:[solve('Take the negative log of each observed one’s probability.',m`L=-\log(1/2)-\log(1/2)`),solve('Combine the two equal terms.',m`L=2\log2`)]
    }
  },
  {
    slide:17, discussion:17, title:'Separate mean and variance contributions to KL', kind:'Gaussian prior',
    problem:m`A two-coordinate encoder has means $(1,0)$ and standard deviations $(1,2)$. Compute its KL to the standard normal prior.`,
    hint:'Square the standard deviations first, then evaluate each coordinate independently.',
    solution:[
      solve('Use positive KL with the variances inside the logarithms.',kl),
      solve('The first coordinate differs only in its mean.',m`D_1=\tfrac12(1+1-1-\log1)=\tfrac12`),
      solve('The second has variance four under the encoder.',m`D_2=\tfrac12(0+4-1-\log4)=\tfrac32-\log2`),
      solve('Add the two coordinate costs.',m`\mathcal L_{\mathrm{KL}}=\tfrac12+\tfrac32-\log2=2-\log2`)
    ],
    takeaway:'Both the location and the spread of the encoder can contribute to divergence from the prior.',
    trap:'Log variance is twice log standard deviation. Squaring a logarithm would give a different expression.',
    practice:{
      problem:m`Set the second standard deviation to $1$ and keep all other parameters. Find the new KL.`,
      solution:[solve('The second coordinate now matches the prior.',m`D_2=\tfrac12(0+1-1-\log 1)=0`),solve('The first cost is unchanged.',m`\mathcal L_{\mathrm{KL}}=\tfrac12+0=\tfrac12`)]
    }
  },
  {
    slide:18, discussion:18, title:'Catch a change in the weight of KL', kind:'Negative ELBO',
    problem:m`For the same four-pixel image, candidate A has total reconstruction cost 4 and prior KL 1. Candidate B has costs 8 and 0. Which has the smaller negative ELBO? A training loop now averages the reconstruction cost over pixels and leaves KL unchanged. Does it still prefer the same candidate?`,
    hint:'Write down which terms are inside the division by four.',
    solution:[
      solve('Use the summed reconstruction cost and add the per-image KL.',m`L=R+K,\qquad L_A=4+1=5,\quad L_B=8+0=8`),
      solve('Average only the reconstruction term. Compare the two revised scores.',m`L'=R/4+K,\qquad L'_A=4/4+1=2,\quad L'_B=8/4+0=2`),
      solve('The revised costs are equal. The original strict preference for A has disappeared.')
    ],
    takeaway:'Averaging one loss term changes the tradeoff between fitting pixels and matching the prior.',
    trap:'Both costs apply to one image. The reconstruction cost supplied in the question already sums over its four pixels.',
    practice:{
      problem:'Keep the per-pixel reconstruction average. How should you scale KL to preserve the original ranking? Compute both revised scores.',
      solution:[solve('Divide both terms by four.',m`L''=(R+K)/4,\qquad L''_A=5/4,\quad L''_B=8/4=2`),solve('Both original scores were multiplied by the same positive factor, so A again has the smaller loss.')]
    }
  },
  {
    slide:22, discussion:21, title:'Propagate one reconstruction gradient', kind:'Reparameterization',
    problem:m`Use $\mu=1$, $\sigma=1/2$, and $\epsilon=-2$. Find $z$. If the upstream reconstruction derivative is $\partial \mathcal L_R/\partial z=3$, find the gradients into $\mu$ and $\sigma$ for this draw.`,
    hint:'Use the chain rule with the noise draw fixed.',
    solution:[
      solve('Scale then shift the fixed draw.',m`z=\mu+\sigma\epsilon=1+\tfrac12(-2)=0`),
      solve('Multiply the upstream derivative by the coefficient on the mean.',m`\frac{\partial\mathcal L_R}{\partial\mu}=\frac{\partial\mathcal L_R}{\partial z}\cdot1=3`),
      solve('The coefficient on the standard deviation is the sampled noise.',m`\frac{\partial\mathcal L_R}{\partial\sigma}=\frac{\partial\mathcal L_R}{\partial z}\epsilon=3(-2)=-6`)
    ],
    takeaway:'Reparameterization allows reconstruction to update encoder outputs through the sampled code.',
    trap:'These are reconstruction gradients for this draw. The separate KL gradients are not included.',
    practice:{
      problem:m`Use $\epsilon=0$ with the same mean, scale and supplied upstream derivative. What changes?`,
      solution:[solve('The code equals the mean.',m`z=1+\tfrac12\cdot0=1`),solve('The local derivative into scale is zero for this draw.',m`\frac{\partial\mathcal L_R}{\partial\mu}=3,\qquad\frac{\partial\mathcal L_R}{\partial\sigma}=3\cdot0=0`)]
    }
  },
  {
    slide:30, discussion:30, title:'Score and sample a conditional model', kind:'Conditional VAE',
    problem:'For a known digit label 7, the conditional decoder gives an expected log-likelihood of −3 and the condition’s prior KL is 1/2. Find the conditional ELBO and describe how to generate two different sevens.',
    hint:'The form of the bound stays the same. Use the condition at generation as well as training.',
    solution:[
      solve('Write the reconstruction score minus the prior cost for the supplied label.',m`\mathcal B(x,c)=\mathbb E_Q[\log P_\theta(x\mid z,c)]-\mathcal L_{\mathrm{KL}}`),
      solve('Use the scores given for class 7.',m`\mathcal B(x,7)=-3-\tfrac12=-\tfrac72`),
      solve('Choose label 7 twice and draw two latent codes from its prior. Give both the code and label to the decoder each time.')
    ],
    takeaway:'A class input can control class identity while the latent draw varies other aspects of the image.',
    trap:'The decoder needs the supplied label even when the same standard Gaussian is used as the prior for every class.',
    practice:{
      problem:'For the same image and label, a second encoder and decoder pair gives expected log-likelihood −2 and KL 2. Which pair has the higher ELBO?',
      solution:[solve('Evaluate the second bound.',m`\mathcal B_2=-2-2=-4`),solve('Compare it with the first.',m`-\tfrac72>-4`)]
    }
  },
  {
    slide:36, discussion:36, title:'Compare candidate losses at two β values', kind:'Regularization',
    problem:m`Candidate A has $\mathcal L_R=2$ and prior KL $1$. Candidate B has $\mathcal L_R=4$ and prior KL $1/2$. Holding the models fixed, choose the lower training loss at $\beta=1$ and at $\beta=5$.`,
    hint:'Recompute only the KL weight. The given reconstruction costs stay fixed in this comparison.',
    solution:[
      solve('Use the β-VAE minimization objective.',betaLoss),
      solve('At unit weight, A wins on total cost.',m`L_A=2+1=3,\qquad L_B=4+\tfrac12=\tfrac92`),
      solve('At five, B benefits from its lower KL.',m`L_A=2+5=7,\qquad L_B=4+\tfrac52=\tfrac{13}{2}`)
    ],
    takeaway:'A stronger prior penalty can favor giving up some reconstruction quality.',
    trap:'Comparing fixed candidates illustrates the objective. Training at a new weight can also change each candidate’s costs.',
    practice:{
      problem:m`At which $\beta$ do the two candidates tie?`,
      solution:[solve('Set the two weighted losses equal.',m`2+\beta=4+\tfrac{\beta}{2}`),solve('Collect the terms that contain beta.',m`\tfrac{\beta}{2}=2\quad\Rightarrow\quad\beta=4`)]
    }
  }
];

const step = (formula, substitution, explanation) => ({formula, substitution, explanation});
const item = (slide, marks, prompt, answer, ...steps) => ({slide, marks, prompt, answer, steps});

export const vaeExam = {
  problems:[
    {
      title:'An image with two plausible causes',
      setup:m`Use a discrete toy decoder with two codes $A$ and $B$. The prior gives each probability $1/2$. For the same observed image $x$, the likelihoods are $P_\theta(x\mid A)=1/4$ and $P_\theta(x\mid B)=3/4$. Use natural logs and leave answers exact.`,
      parts:[
        item(9,3,'Compute the two joint probabilities for the observed image and its evidence.',
          'Award 1 mark for each joint probability and 1 for the sum.',
          step(m`P_\theta(x,z)=P_\theta(x\mid z)P(z)`,
            m`P_\theta(x,A)=\tfrac14\cdot\tfrac12=\tfrac18,\quad P_\theta(x,B)=\tfrac34\cdot\tfrac12=\tfrac38`),
          step(evidence,m`P_\theta(x)=\tfrac18+\tfrac38=\tfrac12`)),
        item(9,2,'Find the posterior probability of each code given the image.',
          'Award 1 mark for each normalized weight.',
          step(posterior,m`P_\theta(A\mid x)=\frac{1/8}{1/2}=\tfrac14,\quad P_\theta(B\mid x)=\frac{3/8}{1/2}=\tfrac34`)),
        item(14,3,'Find the ELBO if the encoder matches the posterior exactly. Compare it with an encoder whose posterior KL is 1/2 for this image.',
          'Award 1 mark for identifying the zero gap, 1 for the tight bound, and 1 for the second bound.',
          step(gap,m`\mathcal B_{\mathrm{exact}}=\log(1/2)-0=-\log2`,'Use evidence one half and a zero posterior gap.'),
          step(gap,m`\mathcal B_{\mathrm{approx}}=\log(1/2)-\tfrac12=-\log2-\tfrac12`,'The approximate encoder lowers the bound by its posterior gap.'))
      ]
    },
    {
      title:'Train a two-coordinate Gaussian encoder',
      setup:m`For one input, the encoder means are $(2,0)$ and the standard deviations are $(1,2)$. The prior is standard normal. Use the noise draw $\boldsymbol\epsilon=(-1,1/2)$. Use natural logs.`,
      parts:[
        item(21,3,'Compute both code coordinates and the local derivative of the first coordinate with respect to its standard deviation.',
          'Award 1 mark for each correct coordinate and 1 for the derivative.',
          step(sample,m`z_1=2+1(-1)=1,\qquad z_2=0+2(\tfrac12)=1`,'Match the noise and scale by coordinate.'),
          step(m`\frac{\partial z_1}{\partial\sigma_1}=\epsilon_1`,
            m`\frac{\partial z_1}{\partial\sigma_1}=-1`,'Keep the same noise draw during differentiation.')),
        item(17,4,'Compute the positive KL cost exactly.',
          'Award 1 mark for the positive-KL formula, 1 for each coordinate cost, and 1 for the sum.',
          step(kl,m`D_1=\tfrac12(2^2+1-1-\log1)=2`,'The first coordinate has unit variance.'),
          step(kl,m`D_2=\tfrac12(0+4-1-\log4)=\tfrac32-\log2`,'The second coordinate has variance four.'),
          step(m`\mathcal L_{\mathrm{KL}}=D_1+D_2`,m`\mathcal L_{\mathrm{KL}}=\tfrac72-\log2`)),
        item(18,3,m`For this draw, estimate the reconstruction cost from binary target $(1,0)$ and predicted probabilities $(1/2,1/2)$ of value one. Use the single draw to estimate the total loss.`,
          'Award 1 mark for scoring the two observed outcomes, 1 for the reconstruction cost, and 1 for the total.',
          step(bce,m`\widehat{\mathcal L}_R=-\log(1/2)-\log(1-1/2)=2\log2`),
          step(loss,m`\widehat{\mathcal L}_{\mathrm{VAE}}=2\log2+\tfrac72-\log2=\tfrac72+\log2`))
      ]
    },
    {
      title:'Compare two conditional decoders',
      setup:m`For a digit-7 condition, model A has reconstruction cost $1$ and prior KL $1$. Model B has reconstruction cost $4$ and prior KL $1/4$. Treat these costs as fixed.`,
      parts:[
        item(30,3,m`At $\beta=1$, compute each conditional ELBO and identify which is larger.`,
          'Award 1 mark per bound and 1 for the correct ranking.',
          step(m`\mathcal B(x,c)=-\mathcal L_R-\mathcal L_{\mathrm{KL}}`,
            m`\mathcal B_A=-1-1=-2,\quad \mathcal B_B=-4-\tfrac14=-\tfrac{17}{4}`,
            'Both costs are conditional on the digit-7 input. A has the higher bound.')),
        item(36,3,m`At $\beta=5$, compute both weighted losses and identify which one is lower.`,
          'Award 1 mark per loss and 1 for choosing B.',
          step(betaLoss,m`\mathcal L_A=1+5=6,\quad \mathcal L_B=4+5(\tfrac14)=\tfrac{21}{4}`)),
        item(30,2,'Describe how to generate two variants of a 7 using the conditional model with the lecture’s shared prior.',
          'Award 1 mark for drawing two codes from the standard normal prior and 1 for giving the selected label 7 to the decoder alongside each code.')
      ]
    }
  ],
  theory:[
    item(10,2,'Why fit an encoder distribution when the generative model already specifies a prior and a decoder?',
      'Award 1 mark for explaining that exact posterior inference needs the evidence integral and 1 for explaining that the encoder predicts a tractable distribution for each observation.'),
    item(14,2,'Explain the two different divergences in the VAE identity and say which one makes the ELBO a lower bound.',
      'Award 1 mark for distinguishing the posterior comparison from the prior comparison. Award 1 for explaining that the posterior KL is nonnegative and is subtracted from log evidence.'),
    item(16,2,'State when squared error can be derived from a Gaussian decoder and when BCE follows from a Bernoulli decoder.',
      'Award 1 mark for the Gaussian with fixed shared variance and 1 for the factorized Bernoulli model over binary pixels.'),
    item(26,2,'Why can a decoder grid look plausible between clusters in an encoder cloud without proving that random prior samples will all work?',
      'Award 1 mark for distinguishing probes of chosen coordinates from locations of real encoded inputs. Award 1 for noting that the grid tests a finite range whereas prior sampling can also visit other regions.'),
    item(39,2,'A higher β gives a narrow vertical cloud and nearly constant output along each horizontal row of a traversal. What does this suggest about the horizontal coordinate? What evidence would you look for before claiming disentanglement?',
      'Award 1 mark for identifying reduced use of the horizontal coordinate and 1 for asking whether a retained direction changes one recognizable property while other properties stay stable.')
  ]
};

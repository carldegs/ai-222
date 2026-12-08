const m = String.raw;
const solve = (text, math) => ({text, math});

const likelihood = m`L(\theta)=\prod_i p_{\mathrm{model}}(\mathbf x^{(i)};\theta)`;
const logLikelihood = m`\log L(\theta)=\sum_i\log p_{\mathrm{model}}(\mathbf x^{(i)};\theta)`;
const bce = m`\ell(t,s)=-t\log s-(1-t)\log(1-s)`;
const discriminator = m`\mathcal L^{(D)}=-\log s_{\mathrm r}-\log(1-s_{\mathrm f})`;
const generator = m`\mathcal L^{(G)}=-\log s_{\mathrm f}`;
const slopeNS = m`d\ell_{\mathrm{NS}}/da=s_{\mathrm f}-1`;
const slopeMM = m`d\ell_{\mathrm{mm}}/da=-s_{\mathrm f}`;

export const examples = [
  {
    slide:14,discussion:14,title:'Compare explicit models by likelihood',kind:'Maximum likelihood and KL',
    problem:m`You observe outcomes $A,A,B$. Model P assigns $(1/2,1/2)$ and model Q assigns $(3/4,1/4)$ to $(A,B)$. Which maximizes the likelihood? Which direction of empirical KL has the same ranking?`,
    hint:'Repeated observations each get a factor in the product. The data distribution is the first argument of forward KL.',
    solution:[
      solve('For P, each observed outcome has probability one half.',m`L_{\mathrm P}=(1/2)^3=1/8=8/64`),
      solve('For Q, use two factors of its A probability and one B probability.',m`L_{\mathrm Q}=(3/4)^2(1/4)=9/64`),
      solve('Q gives the higher likelihood. The fixed empirical frequencies belong on the left of the KL.',m`D_{\mathrm{KL}}(\hat p_{\mathrm{data}}\Vert p_{\mathrm{model}})`)
    ],
    takeaway:'A model can trade lower likelihood on one outcome for higher likelihood on more frequent outcomes.',
    trap:'Give each observation one term. Averaging the probabilities of just the distinct outcomes would erase their frequencies.',
    practice:{
      problem:'Keep the models and change the data to A, B, B. Which model now wins?',
      solution:[solve('P still gives the same likelihood.',m`L_{\mathrm P}=8/64`),solve('Q pays for two lower-probability B terms.',m`L_{\mathrm Q}=(3/4)(1/4)^2=3/64<8/64`)]
    }
  },
  {
    slide:18,discussion:18,title:'Score one pair of examples in both phases',kind:'Adversarial loss',
    problem:m`One real image gets $D(\mathbf x)=1/2$ and one fake gets $D(G(\mathbf z))=1/4$. Use the sum of the two group means for D. Find its loss and the non-saturating loss for G.`,
    hint:'D uses the fake’s complementary probability, and G uses the fake’s probability of real.',
    solution:[
      solve('Use the real probability on the real image and the fake probability on the fake image.',discriminator),
      solve('Evaluate D’s loss under the target assigned to each image.',m`\mathcal L^{(D)}=-\log(1/2)-\log(3/4)=\log(8/3)`),
      solve('Evaluate G on the generated image with the target of one.',m`\mathcal L^{(G)}=-\log(1/4)=\log4`)
    ],
    takeaway:'Both losses use the same fake score, but their different targets change which probability gets logged.',
    trap:'Real examples appear in the discriminator’s loss. This generator loss uses only generated examples.',
    practice:{
      problem:m`Keep the real score and raise the fake score to $1/2$. Recompute both losses.`,
      solution:[solve('The discriminator now pays the same on both groups.',m`\mathcal L^{(D)}=2\log2`),solve('The generator’s cost goes down.',m`\mathcal L^{(G)}=\log2`)]
    }
  },
  {
    slide:19,discussion:18,title:'Find the best real score for a fixed generator',kind:'Pointwise discriminator',
    problem:m`For one discrete image type, real data have mass $1/4$ and the generator has mass $3/4$. Under equal group weighting, find the optimal real score there. What if both masses are $1/4$?`,
    hint:'The denominator includes the combined real and generated mass at that image type.',
    solution:[
      solve('Use the pointwise optimum under a fixed generator.',m`D^*(\mathbf x)=\frac{p_{\mathrm{data}}(\mathbf x)}{p_{\mathrm{data}}(\mathbf x)+p_G(\mathbf x)}`),
      solve('With more generated mass the real score is low.',m`D^*(\mathbf x)=\frac{1/4}{1/4+3/4}=\tfrac14`),
      solve('Equal masses give an even split.',m`D^*(\mathbf x)=\frac{1/4}{1/4+1/4}=\tfrac12`)
    ],
    takeaway:'The optimal score depends on the two distributions’ relative mass at the input.',
    trap:'This result assumes an ideal discriminator under equal weighting, not an arbitrary trained classifier’s output.',
    practice:{
      problem:m`Fix real mass at $1/4$ and lower generated mass to $1/8$. Find the new optimal score.`,
      solution:[solve('Add the two masses.',m`p_{\mathrm{data}}+p_G=\tfrac14+\tfrac18=\tfrac38`),solve('Divide the real mass by that total.',m`D^*(\mathbf x)=\frac{1/4}{3/8}=\tfrac23`)]
    }
  },
  {
    slide:23,discussion:23,title:'Follow a loss derivative into a generator weight',kind:'Gradient path',
    problem:m`For one scalar path, $s=1/4$ and the generator uses target one. The discriminator input slope is $ds/dx'=1/4$, and one generator weight has slope $dx'/d\theta^{(G)}=2$. Find the derivative of the generator loss with respect to that weight.`,
    hint:'Holding the discriminator parameters fixed does not remove the input derivative.',
    solution:[
      solve('The loss is the negative log of the generated image’s real score.',m`\frac{d\ell}{ds}=-\frac1s=-4`),
      solve('Multiply the three slopes along the active gradient path.',m`\frac{d\ell}{d\theta^{(G)}}=\frac{d\ell}{ds}\frac{ds}{dx'}\frac{dx'}{d\theta^{(G)}}`),
      solve('Substitute the supplied discriminator and generator slopes.',m`\frac{d\ell}{d\theta^{(G)}}=(-4)(\tfrac14)(2)=-2`)
    ],
    takeaway:'The update uses the discriminator input slope without updating discriminator weights.',
    trap:'Detaching the image would remove this gradient route even though the discriminator could still score the image.',
    practice:{
      problem:'If the discriminator’s input slope is zero at the current image, what signal does this path give the generator weight?',
      solution:[solve('Keep the generator and loss slopes the same, but set the middle slope to zero.',m`(-4)(0)(2)=0`),solve('This route supplies zero gradient at that point.')]
    }
  },
  {
    slide:24,discussion:24,title:'Count values through the first DCGAN expansion',kind:'Architecture',
    problem:m`The generator starts its grid at $7\times7$ with 128 channels. The first stride-two expansion doubles both axes and keeps 128 channels. How many values are in the starting grid, and by what factor does the count grow?`,
    hint:'Multiply height, width, and channels. Double each spatial factor independently.',
    solution:[
      solve('Count starting-grid values.',m`7\cdot7\cdot128=49\cdot128=6272`),
      solve('Doubling each side gives the next grid.',m`(7,7,128)\to(14,14,128)`),
      solve('Divide the new count by the old one.',m`\frac{14\cdot14\cdot128}{7\cdot7\cdot128}=4`)
    ],
    takeaway:'Doubling the height and width quadruples the value count if channels stay constant.',
    trap:'The first dense reshape specifies all three axes. The raw latent length, 100, is the input to that dense layer.',
    practice:{
      problem:'The next expansion doubles both spatial axes and halves the channels from 128 to 64. What is its value-count multiplier?',
      solution:[solve('Multiply the factors for the three axes.',m`2\cdot2\cdot(64/128)=2`),solve('The count doubles even while the image grid area grows by four.')]
    }
  },
  {
    slide:25, discussion:25, title:'Audit a grid of convincing digits', kind:'Sample diversity',
    problem:'A toy dataset contains equal numbers of zeros and ones. In 12 independent noise draws, generator A produces 12 different-looking zeros. Generator B produces six zeros and six ones, repeating exactly one image for each class. Compute the observed class fractions. Which failure can you see for each generator?',
    hint:'Count the classes first. Then hold the class fixed and count different images.',
    solution:[
      solve('Divide each class count by the number of draws.',m`(f_0,f_1)_A=(12/12,0/12)=(1,0),\qquad (f_0,f_1)_B=(6/12,6/12)=(1/2,1/2)`),
      solve('A shows variation in handwriting but misses ones in this sample. B matches the class proportions exactly, yet changing the noise produced no visible variety within either class.'),
      solve('Twelve draws describe the observed grid. Check larger independent samples against real examples before concluding that a possible output can never occur.')
    ],
    takeaway:'Check whether the generator covers the classes and whether it covers the variation inside each class.',
    trap:'Counting distinct pixel arrays alone could make A look diverse even though every digit in its grid is a zero.',
    practice:{
      problem:'A third generator returns six distinct zeros and six distinct ones. All 12 images are exact copies of training images. Which checks did it pass, and what additional comparison exposes the problem?',
      solution:[solve('Its grid passes the class-frequency and within-class variety checks. Comparing the generated images with the training set reveals the exact matches. Diversity within a grid alone cannot establish that a generator produced novel examples.')]
    }
  },
  {
    slide:27,discussion:26,title:'Score the same class-conditioned fake twice',kind:'Conditional GAN',
    problem:m`A generated image requested with class 7 receives real probability $1/8$ under that condition. Compute the fake term when training D and the generator loss for the same sample. Which class condition reaches D each time?`,
    hint:'The class stays fixed. Only the authenticity target changes between the updates.',
    solution:[
      solve('For D, the fake’s target is zero, so use the complement.',m`\ell_{\mathrm D,f}=-\log(1-1/8)=\log(8/7)`),
      solve('For G, use the real score directly.',m`\ell_{\mathrm G}=-\log(1/8)=\log8=3\log2`),
      solve('Both times pair the image with the requested class 7. In the generator phase keep D fixed and backpropagate through its image input.')
    ],
    takeaway:'The condition specifies the requested content. The binary target specifies what the current loss asks D to score.',
    trap:'Passing a different class to D would score a different image–condition pair.',
    practice:{
      problem:m`The class-7 pair now gets real score $1/2$. Compare the per-sample losses.`,
      solution:[solve('The two target probabilities are both one half.',m`1-s=s=1/2`),solve('The numerical losses match at this score, even with different targets.',m`\ell_{\mathrm D,f}=\ell_{\mathrm G}=\log2`)]
    }
  }
];

const step = (formula, substitution, explanation) => ({formula, substitution, explanation});
const item = (slide, marks, prompt, answer, ...steps) => ({slide, marks, prompt, answer, steps});

export const ganExam = {
  problems:[
    {
      title:'Fit an explicit model to repeated outcomes',
      setup:m`You observe $A,B,B$. Candidate U assigns mass $(1/2,1/2)$ to $(A,B)$ and candidate S assigns $(1/4,3/4)$. Assume IID observations and use natural logarithms.`,
      parts:[
        item(12,3,'Compute the training-set likelihood of each candidate and choose the maximum-likelihood candidate.',
          'Award 1 mark per exact likelihood and 1 for choosing S.',
          step(likelihood,m`L_{\mathrm U}=(1/2)^3=8/64`),
          step(likelihood,m`L_{\mathrm S}=(1/4)(3/4)^2=9/64`)),
        item(12,2,'Find the log-likelihood of U and explain what taking a log does to the ranking.',
          'Award 1 mark for the exact log-likelihood and 1 for noting that the increasing logarithm preserves the ordering.',
          step(logLikelihood,m`\log L_{\mathrm U}=3\log(1/2)=-3\log2`)),
        item(14,3,'Find the two empirical masses, state which way KL points, and name the term that can be dropped when optimizing.',
          'Award 1 mark for the correct masses, 1 for putting the empirical distribution first, and 1 for identifying the expected log of the empirical distribution as independent of the model.',
          step(m`\hat p_{\mathrm{data}}(x)=n_x/m`,m`\hat p_{\mathrm{data}}(A)=\tfrac13,\qquad \hat p_{\mathrm{data}}(B)=\tfrac23`))
      ]
    },
    {
      title:'Two update phases, one generated sample',
      setup:m`There is one real and one generated image. The discriminator gives real scores $s_{\mathrm r}=3/4$ and $s_{\mathrm f}=1/4$. Use the sum of group losses for D and the lecture’s non-saturating objective for G.`,
      parts:[
        item(18,3,'Compute the discriminator loss and identify the target for each image.',
          'Award 1 mark for the two targets, 1 for the two probabilities actually scored, and 1 for the exact sum.',
          step(bce,m`t_{\mathrm r}=1,\qquad t_{\mathrm f}=0`),
          step(discriminator,m`\mathcal L^{(D)}=-\log(3/4)-\log(3/4)=2\log(4/3)`)),
        item(18,3,'Compute the generator loss and the two generator logit slopes for non-saturating and original minimax training.',
          'Award 1 mark for the generator loss and 1 mark per correct logit slope.',
          step(generator,m`\mathcal L^{(G)}=-\log(1/4)=\log4`,'The generated example is scored with the target of one.'),
          step(slopeNS,m`d\ell_{\mathrm{NS}}/da=\tfrac14-1=-\tfrac34`),
          step(slopeMM,m`d\ell_{\mathrm{mm}}/da=-\tfrac14`)),
        item(23,2,'For the generator update, which network changes, and why must the gradient pass through the other network?',
          'Award 1 mark for updating G while D stays fixed and 1 for explaining that D’s input derivative provides the signal about how the generated image should change.')
      ]
    },
    {
      title:'Request a digit and keep the two labels separate',
      setup:m`A CGAN has 100 noise values and a 10-class one-hot condition. The requested class is 7. A matched real pair gets real probability $1/2$, and a generated pair for the same condition gets real probability $1/8$. Sum the real and fake group losses for D.`,
      parts:[
        item(30,2,'State the number of inputs to the first generator dense layer and identify which class entry is one.',
          'Award 1 mark for the input size and 1 for the index 7 entry under digit indices 0 through 9.',
          step(m`\dim([\mathbf z;\mathbf y'])=\dim(\mathbf z)+\dim(\mathbf y')`,m`\dim([\mathbf z;\mathbf y'])=100+10=110`)),
        item(27,3,'Compute the discriminator loss and generator loss on these scores.',
          'Award 1 mark for scoring the fake complement in the discriminator update, 1 for the discriminator total, and 1 for the generator loss.',
          step(discriminator,m`\mathcal L^{(D)}=-\log(1/2)-\log(7/8)=\log(16/7)`,'Both scores were evaluated with the corresponding image and the requested or dataset class.'),
          step(generator,m`\mathcal L^{(G)}=-\log(1/8)=3\log2`)),
        item(29,3,'How would you generate two new variants of this digit? Explain why removing the class input from D during training weakens this control.',
          'Award 1 mark for holding class 7 fixed, 1 for drawing different noise, and 1 for explaining that an unconditioned discriminator can reward plausible digits without checking the requested class.')
      ]
    }
  ],
  theory:[
    item(4,2,'Why can a super-resolved image look sharper while having lower PSNR?',
      'Award 1 mark for explaining that an adversarial objective can favor plausible high-frequency details and 1 for explaining that pixel fidelity scores penalize details that differ from the observed original.'),
    item(8,2,'How does cycle consistency use unpaired images for translation? Name one limitation.',
      'Award 1 mark for explaining the forward-and-back reconstruction constraint and 1 for explaining that it does not identify a unique desired translation.'),
    item(13,2,'What distribution-fitting goal do explicit likelihood models and GANs share? How does a standard GAN obtain its training feedback?',
      'Award 1 mark for matching the data distribution and 1 for explaining that an adversarial discriminator learns from observed and generated samples and supplies the feedback.'),
    item(19,2,'Under what ideal circumstances is one half the optimal discriminator output at an input? Why does observing that score alone establish little?',
      'Award 1 mark for equal positive real and generated densities under equal group weighting. Award 1 for recognizing that an untrained or weak discriminator can also output one half.'),
    item(25,2,'A grid shows sharp digits but most outputs are 3s even though training had many classes. What failure does this suggest, and what evaluation could test it?',
      'Award 1 mark for identifying mode collapse or missing modes, and 1 for evaluating class coverage or variety from more noise draws.')
  ]
};

const m = String.raw;
const solve = (text, math) => ({text, math});

export const examples = [
  {
    slide:5, discussion:3, title:'Trace a code and find what was lost', kind:'Encoder and decoder',
    problem:m`Let $f((a,b))=a$ and $g(h)=(h,h)$. Encode and reconstruct $(2,3)$. Give another input with the same code.`,
    hint:'The encoder retains the first entry. The decoder repeats it.',
    solution:[
      solve('Apply the encoder to the input.', m`h=f((2,3))=2`),
      solve('Feed the code into the decoder.', m`\mathbf{r}=g(2)=(2,2)`),
      solve(m`Changing just the second entry leaves the code alone. For example, $(2,4)$ has code $2$ and the same reconstruction.`)
    ],
    takeaway:'The decoder cannot distinguish inputs that share a code.',
    trap:'The code is a scalar here, while the reconstruction still has two entries.',
    practice:{
      problem:m`Find the reconstruction of $(4,4)$ and explain why it can be exact.`,
      solution:[solve('Encode the first entry.',m`h=f((4,4))=4`),solve('Repeat it. The input already fits this decoder’s rule.',m`g(4)=(4,4)`)]
    }
  },
  {
    slide:18, discussion:17, title:'Count values in the channel', kind:'Compression',
    problem:m`A $28\times28$ image is encoded into four values. Find the input-to-code dimension ratio, then find the payload bit ratio if pixels use 8 bits and code values use 16 bits. Assume the decoder is already shared and ignore headers.`,
    hint:'Multiply each side’s number of values by the number of bits per value for the second ratio.',
    solution:[
      solve('Count pixels and divide by the code width.',m`784/4=196`),
      solve('Apply the two precisions to the payloads.',m`(784\cdot8)/(4\cdot16)=98`),
      solve('There are 196 input values per code value and 98 input bits per transmitted bit under these assumptions.')
    ],
    takeaway:'Dimensions measure how many values cross the channel. Precision determines how many bits each value costs.',
    trap:'Multiplying both sides by the same assumed precision would miss the fact that a code value costs twice as many bits here.',
    practice:{
      problem:'Repeat for a two-value code with 8 bits per value.',
      solution:[solve('Divide the input dimension by the code dimension.',m`784/2=392`),solve('Each side uses the same bits per value.',m`(784\cdot8)/(2\cdot8)=392`)]
    }
  },
  {
    slide:19, discussion:19, title:'Score two reconstructions', kind:'Mean squared error',
    problem:m`For target $(2,4)$, compare reconstructions A $(1,5)$ and B $(2,2)$ by per-example MSE.`,
    hint:'Square each coordinate difference and divide the sum by two.',
    solution:[
      solve('Write the loss for two coordinates.',m`L_{\mathrm{MSE}}=\frac{(x_1-r_1)^2+(x_2-r_2)^2}{2}`),
      solve('For A, both residuals have magnitude one.',m`L_A=\frac{(2-1)^2+(4-5)^2}{2}=1`),
      solve('For B, the first value is exact and the second misses by two.',m`L_B=\frac{(2-2)^2+(4-2)^2}{2}=2`)
    ],
    takeaway:'Under MSE, one large error may cost more than several smaller errors.',
    trap:'The signed residuals for A cancel in their sum. Their squares remain positive.',
    practice:{
      problem:m`Compute the MSE for the reconstruction $(2,3)$ with the same target.`,
      solution:[solve('Write the coordinate residuals.',m`(2-2,\ 4-3)=(0,1)`),solve('Average their squares.',m`L=(0^2+1^2)/2=1/2`)]
    }
  },
  {
    slide:20, discussion:20, title:'Find the feature a bottleneck loses', kind:'Linear projection',
    problem:m`A toy encoder stores the average of two coordinates and the decoder repeats it. Inputs A and B are $(1,5)$ and $(5,1)$. Before calculating, predict whether a classifier reading only the code could tell which coordinate was larger. Check your prediction by reconstructing both inputs.`,
    hint:'Swapping the coordinates changes their order. What does it do to their sum?',
    solution:[
      solve('Encode each input.',m`h=(a+b)/2,\qquad h_A=(1+5)/2=3,\quad h_B=(5+1)/2=3`),
      solve('Decode the common value.',m`g(h)=(h,h),\qquad g(h_A)=g(h_B)=(3,3)`),
      solve('The correct answer to “which coordinate is larger?” changes when the entries swap. A classifier receiving the same 3 both times must give the same prediction for both, so it cannot reliably recover their order.')
    ],
    takeaway:'A representation can retain the average exactly while losing the feature a later task needs.',
    trap:'A more powerful classifier still receives the same input for both cases.',
    practice:{
      problem:m`The next task asks for the sum of the coordinates. Can the same code answer exactly for every pair? Give the rule and try it on $(2,6)$.`,
      solution:[solve('Double the retained average to recover the sum.',m`a+b=2h,\qquad h=(2+6)/2=4,\quad 2h=8`)]
    }
  },
  {
    slide:22, discussion:22, title:'Score a sampled code', kind:'Negative log-likelihood',
    problem:m`For an observed binary target $x=1$ and sampled code $h=2$, a decoder assigns $p_{\mathrm{dec}}(1\mid2)=1/4$. Compute its loss. How does it change if the probability becomes $1/2$?`,
    hint:'Use the probability of the observed value and leave logs in exact form.',
    solution:[
      solve('Write the decoder’s per-code loss.',m`L_{\mathrm{NLL}}=-\log p_{\mathrm{dec}}(x\mid h)`),
      solve('Score the initial probability.',m`L_{\mathrm{initial}}=-\log(1/4)=\log4`),
      solve('Score the revised probability and compare.',m`L_{\mathrm{revised}}=-\log(1/2)=\log2,\quad L_{\mathrm{initial}}-L_{\mathrm{revised}}=\log2`)
    ],
    takeaway:'The same target costs less when the decoder assigns it greater probability.',
    trap:'The encoder’s probability of selecting the sampled code is a different quantity.',
    practice:{
      problem:m`The same decoder now sees target $x=0$ and gives $x=1$ probability $3/4$. Find the loss.`,
      solution:[solve('Use the complementary probability.',m`p_{\mathrm{dec}}(0\mid2)=1-3/4=1/4`),solve('Score the observed zero.',m`L=-\log(1/4)=\log4`)]
    }
  },
  {
    slide:25, discussion:25, title:'Check which target rewards restoration', kind:'Denoising',
    problem:m`A clean example $(2,4)$ becomes $(2,0)$ after masking. Output A copies $(2,0)$ and output B predicts $(2,3)$. Compare them using the correct denoising loss with per-example MSE.`,
    hint:'Both predictions must be compared to the same original pair.',
    solution:[
      solve(m`The encoder sees $\tilde{\mathbf{x}}=(2,0)$ and the loss uses $\mathbf{x}=(2,4)$.`),
      solve('Compute the clean-target error of the copy.',m`L_A=\frac{(2-2)^2+(4-0)^2}{2}=8`),
      solve('Compute the clean-target error of the estimate.',m`L_B=\frac{(2-2)^2+(4-3)^2}{2}=\frac12`)
    ],
    takeaway:'The clean target rewards restoring the missing entry.',
    trap:'Using the noisy target would reward the exact copy with zero loss.',
    practice:{
      problem:m`What would the loss be for $(2,4)$ as the output? What can you conclude about this training pair?`,
      solution:[solve('Compare the prediction with the clean target.',m`L=\frac{(2-2)^2+(4-4)^2}{2}=0`),solve('This example is perfectly restored. Other clean examples could produce the same masked view.')]
    }
  },
  {
    slide:30, discussion:29, title:'Explain an average color under squared loss', kind:'Colorization',
    problem:m`The same grayscale input has color coordinate $0$ or $4$ with equal frequency. Compare the mean squared loss across examples for predicting $0$ every time and predicting $2$ every time.`,
    hint:'Compute the two errors for each fixed prediction before taking their mean.',
    solution:[
      solve('Average the squared error over the two equally weighted targets.',m`\bar L(c)=\frac{(0-c)^2+(4-c)^2}{2}`),
      solve('Score the endpoint prediction.',m`\bar L(0)=\frac{0^2+4^2}{2}=8`),
      solve('Score the average prediction.',m`\bar L(2)=\frac{(-2)^2+2^2}{2}=4`)
    ],
    takeaway:'The average can have better squared loss than committing to either actual color.',
    trap:'A low mean loss does not imply the output is one of the original colors.',
    practice:{
      problem:m`Repeat for equal-frequency color values $2$ and $4$. Compare predicting $2$ with predicting $3$.`,
      solution:[solve('Score predicting 2.',m`\bar L(2)=\frac{0^2+2^2}{2}=2`),solve('Score predicting 3.',m`\bar L(3)=\frac{(-1)^2+1^2}{2}=1`)]
    }
  }
];

const step = (formula, substitution, explanation) => ({formula, substitution, explanation});
const item = (slide, marks, prompt, answer, ...steps) => ({slide, marks, prompt, answer, steps});
const mse = m`L_{\mathrm{MSE}}(\mathbf{x},\mathbf{r})=\frac{1}{d}\sum_{j=1}^{d}(x_j-r_j)^2`;
const nll = m`L_{\mathrm{NLL}}=-\log p_{\mathrm{dec}}(x\mid h)`;

export const autoencoderExam = {
  problems: [
    {
      title:'A one-coordinate bottleneck',
      setup:m`A toy linear autoencoder uses $f((a,b))=(a+b)/2$ and $g(h)=(h,h)$. Measure error with per-example MSE across both coordinates.`,
      parts:[
        item(20,2,m`Find the code and reconstruction for $\mathbf{x}=(1,3)$.`,
          'Award 1 mark for the code and 1 for the reconstruction.',
          step(m`h=f((a,b))=(a+b)/2`,m`h=f((1,3))=(1+3)/2=2`,'The two observed coordinates are 1 and 3.'),
          step(m`\mathbf{r}=g(h)=(h,h)`,m`\mathbf{r}=g(2)=(2,2)`)),
        item(19,3,m`Find the MSE for the reconstruction of $(1,3)$ and compare it to the MSE for input $(2,2)$.`,
          'Award 1 mark for the MSE formula, 1 for the correct first loss, and 1 for the reconstruction and zero loss of the second input.',
          step(mse,m`L((1,3),(2,2))=\frac{(1-2)^2+(3-2)^2}{2}=1`,'The target has two coordinates. Its reconstruction was found in the previous part.'),
          step(m`\mathbf{r}=g(f(\mathbf{x}))`,m`g(f((2,2)))=g(2)=(2,2)`),
          step(mse,m`L((2,2),(2,2))=\frac{0^2+0^2}{2}=0`)),
        item(6,2,'What do these two inputs show about exact reconstruction and a bottleneck?',
          'Award 1 mark for identifying that the two inputs share code 2 and therefore share the output. Award 1 for explaining that exact reconstruction on the pair already lying on the retained line does not establish identity everywhere.')
      ]
    },
    {
      title:'A decoder with uncertain output',
      setup:m`The observed target is $x=1$. The encoder draws $h=0$ or $h=1$ with equal probability. The decoder assigns $p_{\mathrm{dec}}(1\mid0)=1/4$ and $p_{\mathrm{dec}}(1\mid1)=1/2$. Use natural logs and keep answers exact.`,
      parts:[
        item(21,2,'Write the two conditional distributions that belong on the encoder and decoder arrows and explain what each conditions on.',
          'Award 1 mark for a conditional distribution over codes given the input on the encoder arrow. Award 1 for a conditional distribution over data values given the code on the decoder arrow.'),
        item(21,3,'Compute the reconstruction negative log-likelihood for each sampled code. Which is smaller?',
          'Award 1 mark per exact loss and 1 for identifying code 1 as the lower-loss code for the observed target.',
          step(nll,m`L_0=-\log(1/4)=\log4`,'Use the probability of the observed 1 at code 0.'),
          step(nll,m`L_1=-\log(1/2)=\log2`,'Use the probability of the observed 1 at code 1.')),
        item(22,2,'Average the two conditional losses using the encoder probabilities and simplify to a multiple of log 2.',
          'Award 1 mark for weighting both losses correctly and 1 for the simplified exact result.',
          step(m`\mathbb{E}_{h\mid x}[L]=\sum_h p_{\mathrm{enc}}(h\mid x)L_h`,
            m`\mathbb{E}_{h\mid x}[L]=\frac12(\log4+\log2)=\frac32\log2`,
            'The sum averages the losses over the two equally likely code draws. Use the log power rule on 4.'))
      ]
    },
    {
      title:'One observation, two possible originals',
      setup:m`Targets $(2,2)$ and $(2,4)$ occur equally often. Masking the second entry to zero produces the same observed pair for both. Use per-example MSE across two coordinates.`,
      parts:[
        item(27,2,'Give both ordered training pairs as (encoder input, loss target).',
          'Award 1 mark per correct pair. Both examples have input (2, 0). The first target is (2, 2), and the second target is (2, 4).'),
        item(25,3,m`For the fixed prediction $(2,3)$, compute its loss on each pair and its mean loss over both.`,
          'Award 1 mark per correct per-example loss and 1 for their average.',
          step(mse,m`L((2,2),(2,3))=\frac{0^2+(2-3)^2}{2}=\frac12`,'The first target retains the unmasked second entry of 2.'),
          step(mse,m`L((2,4),(2,3))=\frac{0^2+(4-3)^2}{2}=\frac12`,'The second clean target uses 4.'),
          step(m`\bar L=(L_1+L_2)/2`,m`\bar L=(1/2+1/2)/2=1/2`)),
        item(30,3,m`Compare the mean loss for always predicting $(2,2)$. Explain how the comparison applies to colorization.`,
          'Award 1 mark for each per-example loss, with the mean included in the second mark. Award 1 for explaining how a grayscale input consistent with several colors can favor their average under MSE.',
          step(mse,m`L((2,2),(2,2))=0,\quad L((2,4),(2,2))=\frac{0^2+(4-2)^2}{2}=2`),
          step(m`\bar L=(L_1+L_2)/2`,m`\bar L=(0+2)/2=1`,'This exceeds the mean loss of 1/2 for the midpoint prediction.'))
      ]
    }
  ],
  theory:[
    item(3,2,'Why is ordinary autoencoder training self-supervised, and what makes unrestricted identity copying a poor representation-learning strategy?',
      'Award 1 mark for explaining that the input provides its own target and 1 for explaining that unrestricted copying does not require the code to capture useful regularities.'),
    item(14,2,'A decoder grid shows recognizable digits. Explain one reason the same decoder might fail on a code drawn at random from a much larger region.',
      'Award 1 mark for linking well-trained outputs to codes the encoder visits and 1 for explaining that the new sample may lie outside those regions.'),
    item(16,2,'How can digit classes appear as colors in an encoder scatter plot when training never used digit labels?',
      'Award 1 mark for explaining that reconstruction can retain shared shape features and 1 for explaining that the known labels can be applied to the plot after training.'),
    item(20,2,'Give the conditions for comparing a linear autoencoder’s reconstruction subspace to PCA. How does allowing nonlinear layers change what can be reconstructed?',
      'Award 1 mark for centered data, linear maps, a fixed matching bottleneck dimension and optimized squared reconstruction error. Award 1 for the ability to follow curved structure.'),
    item(30,2,'How are the training pairs for grayscale colorization and denoising alike? What changes between them?',
      'Award 1 mark for identifying the original as the target in both. Award 1 for distinguishing the input transformations: grayscale conversion versus a corruption such as masking or adding noise.')
  ]
};

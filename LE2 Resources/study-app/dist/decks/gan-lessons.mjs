const m = String.raw;

export const ganLessons = [
  {
    title:'Generate data from noise or a partial observation',
    context:'Suppose all you have is a random vector and you want a plausible handwritten digit. Or suppose you have a low-resolution photo and want plausible details. A generative adversarial network learns to produce outputs using feedback from another network.',
    summary:'A GAN learns a generator whose samples resemble the data. It can start from noise or be given an additional input, such as a low-resolution image.',
    recall:'A realistic-looking reconstruction can invent details that were never observable in the input.',
    steps:[
      {slide:1,end:1,title:'Generative Adversarial Networks',explain:['Rowel Atienza’s lecture introduces applications, the adversarial losses, convolutional training, and conditional generation.']},
      {slide:2,end:3,title:'Ask what the model receives and what it learns to produce',explain:[
        m`In the [[2:noise-to-digit diagram]], the starting point is a draw $\mathbf z$ from a simple noise distribution. A generator maps it to a sample. Repeating this with fresh noise creates an output distribution, the range of samples produced and how often each kind appears.`,
        'The [[3:generative-model landscape]] places GANs alongside variational autoencoders, diffusion models, and flows. They share the goal of learning to generate data. Here a discriminator, a model that scores real versus generated examples, provides the training feedback.',
        'Noise-to-image synthesis is one use. Inpainting supplies a partially observed image and fills missing regions. Super-resolution uses a low-resolution observation, and translation starts with an image in another domain.'
      ]},
      {slide:4,end:5,title:'Compare pixel fidelity and plausible detail',explain:[
        'The [[4:SRGAN comparison]] shows four ways to view the same crop. Bicubic interpolation smooths between existing pixels. SRResNet minimizes mean squared error (MSE) between predicted and original pixels. SRGAN uses an adversarial component to encourage realistic detail, and the last panel is the observed high-resolution original.',
        'Look at the texture and edges. The example illustrates why perceptual plausibility can differ from numerical pixel fidelity. PSNR and SSIM are image comparison scores printed above the panels. Here the MSE-trained model has higher PSNR than SRGAN, even if you find SRGAN’s textures more convincing.',
        'The [[5:ProGANSR example]] points to progressive single-image super-resolution. Upscaling is built across resolutions. If fine details were lost at capture, any restored texture is an estimate.'
      ],figure:{page:4,box:[3,17,95,68],caption:'Compare knit texture across the second, third, and original panels. Then compare the printed scores with what you see.'},
      check:['Why might an image with sharper-looking texture score lower on pixel fidelity?','The generated detail can be plausible while differing from the exact texture in the original. A score based on pixel error measures that difference.']}
    ]
  },
  {
    title:'Match the training signal to the image task',
    context:'Changing an image into a map and drawing a portrait from noise both produce images, but they offer different training information. Look for which example, pair, or scale gives the generator something to learn from.',
    summary:'Applications differ in the input data and constraints. Paired translation uses matched examples, while unpaired methods use relationships such as round-trip consistency.',
    recall:'In progressive growing, resolution changes over training. In StyleGAN, the synthesis architecture controls style at multiple scales.',
    steps:[
      {slide:6,end:8,title:'Distinguish paired and unpaired translation',explain:[
        'A domain is a type of data, such as aerial photos or street maps. [[6:Pix2Pix]] uses paired training examples, such as a map and the corresponding aerial photo of the same location. The discriminator can judge whether the output looks like a valid match for the input.',
        'In [[7:DiscoGAN]], the two collections can contain unrelated bags and shoes. The model learns cross-domain relationships without an aligned example for each input. [[8:CycleGAN]] illustrates unpaired image translation with animals. Its cycle consistency asks that translating forward and then back approximately recover the starting image, limiting how much input information the model can discard.',
        'Round-trip consistency is useful when aligned targets are unavailable. Several plausible mappings may still satisfy the constraint.'
      ],figure:{page:6,box:[0,30,100,67],caption:'Each pair shows the source and output. Aerial-to-map and labels-to-street-scene are examples where a training target can be aligned with the input.'},
      check:['If you have a folder of horses and a separate folder of zebras with no matched images, what can replace an aligned target in training?','Use a constraint such as cycle consistency. Translate an input there and back, then compare the result to the original input.']},
      {slide:9,end:10,title:'Compare growth over training with control across scales',explain:[
        '[[9:Progressive Growing of GANs]] starts the generator and discriminator at a low resolution, then adds layers for finer detail as training progresses. The idea is to learn large-scale structure first, with later layers learning higher-resolution detail.',
        '[[10:StyleGAN]] changes the generator architecture. It supplies styles at different synthesis scales, illustrated with coarse, middle, and fine inputs. A scale can influence attributes such as pose or texture in the example. The figure illustrates scale-specific control without implying one code per named attribute.'
      ],figure:{page:10,box:[26,3,72,94],caption:'Read the coarse, middle, and fine style inputs on the left, then inspect how their visual properties combine in the output.'}},
      {slide:11,end:11,title:'Separate visual plausibility from provenance',explain:[
        'The [[11:deepfake example]] places a reference and a synthesized result side by side. Real-looking output shows that images or audio can be altered convincingly. It cannot establish that a recording is authentic. Provenance concerns where the media came from and how it was produced.',
        'When assessing the generator in this lecture, distinguish plausibility of samples, variety across samples, and fidelity to any supplied input. Each asks a different question.'
      ]}
    ]
  },
  {
    title:'Connect maximum likelihood to forward KL',
    context:'You observe examples and want a model that assigns them high probability. Start with an explicit likelihood, then see why KL expresses the same population fitting goal under the stated assumptions. That background sets up a comparison with adversarial training.',
    summary:'An IID likelihood is a product whose log is a sum. Forward KL against the data equals a data-only constant plus the expected negative model log-likelihood.',
    recall:'MLE needs an evaluable model likelihood. The standard GAN learns a sampler through the discriminator’s feedback.',
    steps:[
      {slide:12,end:13,title:'Turn an IID product into a sum of logs',explain:[
        m`The [[12:maximum-likelihood slide]] picks parameters $\theta$ that give the observed training set high likelihood. IID means independent and identically distributed. Under that assumption multiply the model’s masses or densities for the individual training examples.`,
        'The logarithm increases with its argument, so taking the log of a positive likelihood preserves which parameters maximize it. The log of a product is the sum of the logs. Averaging that sum divides by a positive sample count and preserves the maximizer too.',
        'The [[13:distribution-matching slide]] describes a goal that GANs and explicit likelihood models share. Standard GAN training uses generated samples and a classifier instead of evaluating the generator’s data likelihood.'
      ],formulas:['likelihood','logLikelihood'],
      check:['Why can you compare sums of log-likelihoods instead of products of likelihoods?','On positive products the log preserves ordering, and the log of the product equals the sum of the logs.']},
      {slide:14,end:14,title:'Find the parameter-dependent part of forward KL',explain:[
        m`The [[14:KL comparison]] uses Kullback–Leibler (KL) divergence, an expected log ratio taken under the distribution on the left. Forward KL here means $D_{\mathrm{KL}}(p_{\mathrm{data}}\Vert p_{\mathrm{model}})$. The order matters. The data distribution stays fixed while the model parameters change.`,
        'Split the log ratio into two logs. The expected data log depends only on the data, so dropping it changes the objective value but preserves its optimizing parameters. At the population level, a model family containing the true distribution can recover it at a global KL minimum under the usual support and finiteness conditions.',
        'The lecture uses an empirical distribution because we observe examples from the unknown data distribution. For discrete data, empirical frequencies give the exact empirical forward-KL equivalence. For continuous densities, the sample mean log-density estimates the population expectation. A finite point-mass empirical distribution and a continuous density do not have a finite KL comparison in that direction.'
      ],formulas:['forwardKL','empiricalAverage'],
      check:['Why can you drop the expected data log from the optimization?','It is determined entirely by the data distribution, so it has no effect on which model parameters minimize KL.']}
    ]
  },
  {
    title:'Read the discriminator and generator losses',
    context:'A generated digit receives a low probability of being real. That is a good outcome for a discriminator that knows the digit is fake. It is a poor outcome for a generator trying to fool it. The losses turn those opposite goals into numbers.',
    summary:'The discriminator minimizes real-versus-fake binary cross-entropy. The lecture’s non-saturating generator loss rewards giving generated examples high real scores.',
    recall:'For a fake sample the discriminator target is zero. Its generator-phase target is one. These targets belong to separate updates.',
    steps:[
      {slide:15,end:17,title:'Identify the two players and their inputs',explain:[
        m`The [[15:two-player framework]] has a generator $G$ and a discriminator $D$. The generator produces an image from noise. The discriminator returns a scalar score for whether a supplied example came from the real dataset. We read that score as a probability for the real label, which the deck encodes as 1.`,
        'In the [[16:analogy]], both genuine and generated examples reach the classifier. Their known origins provide supervised labels, even if the original dataset has no class annotations.',
        m`The [[17:parameter diagram]] labels the two parameter sets $\theta^{(D)}$ and $\theta^{(G)}$. A loss can depend on both models. The training phase determines which set is updated. Both networks being differentiable lets feedback travel through their composition.`
      ],formulas:['mapping'],figure:{page:17,box:[10,21,83,65],caption:'Follow noise to generated data below, and data to a discriminator score above. Compare the trainable parameter highlighted in each path.'},
      check:['You have a folder of images with no class labels and a generator. Where do the discriminator’s labels come from?','You know which images you took from the folder and which the generator produced. Their origin provides the real or fake target even when their contents are unlabeled.']},
      {slide:18,end:19,title:'Derive each loss from the target for that update',explain:[
        m`The [[18:loss slide]] uses binary cross-entropy (BCE), the negative log of the probability assigned to the correct binary target. If the assigned real probability is $s$, a real target uses $-\log s$ and a fake target uses $-\log(1-s)$. The discriminator averages each term over its own group and adds them.`,
        m`For the generator, use the fake example $G(\mathbf z)$ with target 1 as a training objective. The [[19:loss annotations]] describe this as trying to fool $D$. Minimizing $-\log D(G(\mathbf z))$ pushes this score upward. This is the non-saturating loss used in the lecture.`,
        'As a supplement, the original minimax game gives the generator the fake log term with the opposite sign from discriminator BCE. A logit is the score before the final sigmoid, the function that converts it to a probability. Differentiation with respect to that logit shows why the non-saturating loss gives a stronger local signal when a discriminator is confidently rejecting a fake. This local comparison alone cannot guarantee useful gradients throughout the model.',
        'Another result from the original game is the optimal discriminator for a fixed generator under equal real and fake weighting. At a point, its best score is the fraction of total density contributed by real data. It equals one half where the two distributions match. A measured score near one half can also come from a discriminator that has not learned to separate them.'
      ],formulas:['bce','discriminator','generator','minimax','sigmoidSlope','gameSlopes','pointwise','optimalD'],
      check:['If the discriminator assigns a very low real score to a fake, how do the discriminator and non-saturating generator losses on that sample respond?','The discriminator’s fake penalty is small because its target is zero. The non-saturating generator penalty is large because its target is one.']}
    ]
  },
  {
    title:'Trace both updates in one training cycle',
    context:'When both networks participate in a forward pass, it is easy to assume both must change. Follow the loss backwards in each phase and distinguish weights held fixed from a path through which gradients still flow.',
    summary:'A discriminator step uses real and generated minibatches with G held fixed. A generator step sends the loss gradient through a fixed discriminator into G.',
    recall:'Freezing D’s parameters preserves the derivative of D’s output with respect to its input for the generator step.',
    steps:[
      {slide:20,end:21,title:'Alternate which set of weights changes',explain:[
        'The [[20:training sequence]] alternates two updates. A minibatch is the small set of examples used for one update. In the discriminator phase use real examples with target 1 and generated examples with target 0. Keep the generator fixed.',
        'For the generator phase, produce fake examples, score them through the discriminator, and use target 1 for the generator loss. The discriminator weights stay fixed during this update. The [[21:dual path diagram]] shows why both networks still participate in the forward pass.',
        'The interactive example holds the two scores fixed while you inspect each update. In actual training, changing either model can change the future scores. An apparently stable loss alone cannot certify realistic and varied samples.'
      ],lab:'alternation',
      check:['Why can the same fake example have different target labels in the two phases?','The discriminator’s target describes sample origin. The generator’s target expresses the real score it is trying to achieve.']},
      {slide:22,end:22,title:'Update D on both origins',explain:[
        'The [[22:discriminator diagram]] sends real data and a generated example into the same classifier with different binary targets. Treat the generated example as a fixed input to this loss. This can be implemented by stopping its gradient path to the generator.',
        'The discriminator learns to change how it scores the two groups. The generator does not need a gradient for this phase.'
      ],figure:{page:22,box:[15,20,77,75],caption:'Follow the fake image from the generator and the real image from the dataset into D. The annotation to the right says the gradient does not pass down to G.'}},
      {slide:23,end:23,title:'Backpropagate through the fixed discriminator into G',explain:[
        m`The [[23:generator diagram]] sends only generated inputs through $D$ with target 1 for their loss. During this update, $D$ is a differentiable function with fixed weights. Its derivative with respect to the generated pixels still tells $G$ how those pixels could change the loss.`,
        'Freezing the discriminator’s parameter updates keeps its input gradient available. Detaching the generated image breaks the route to the generator. The chain rule multiplies derivatives through the discriminator input and then through the generator weights.'
      ],formulas:['gradient'],figure:{page:23,box:[10,20,84,76],caption:'Read from the binary cross-entropy up through D and backward along the fake-image arrow to G. The discriminator weights are frozen along this route.'},
      check:['If the gradient stops at the generated image on this pass, can the generator weights learn from the discriminator loss signal?','No. The generator update needs the derivative through the generated image back to its weights. The discriminator’s weights can stay frozen throughout.']}
    ]
  },
  {
    title:'Follow image shapes through DCGAN',
    context:'The two objectives can be used with many network architectures. For images, ask how the generator turns a short vector into a two-dimensional grid and how the discriminator reduces that grid to one decision.',
    summary:'DCGAN implements G and D with convolutional networks. The deck’s generator expands a latent vector to an image, and the discriminator downsamples features to a single sigmoid score.',
    recall:'Read the discriminator tower upward from the images. It emits one authenticity score. To assess mode collapse in a sample grid, check class frequencies and variation within each class.',
    steps:[
      {slide:24,end:24,title:'Trace dimensions from a noise vector to a digit and back to a score',explain:[
        m`In the [[24:Keras DCGAN figure]], $G$ starts with a 100-dimensional noise vector. A dense layer produces $7\cdot7\cdot128$ values, which reshape into a $7\times7$ grid with 128 channels. Two transposed convolution layers with stride 2 expand the spatial grid. The later layers produce one output channel and a sigmoid gives pixel values in the unit interval.`,
        m`For the intended doubling with appropriate padding, the spatial sizes go $7\to14\to28$, matching the grayscale MNIST image. Transposed convolution here learns how to expand features. A convolutional discriminator takes a real or fake image and applies strided convolution to reduce spatial resolution. After flattening, one output unit and sigmoid produce the real probability.`,
        'BN in the diagram is batch normalization. ReLU passes positive values and clips negative values to zero. LeakyReLU keeps a small slope on negative values. The figure is the lecture’s Keras example of the DCGAN architecture.'
      ],formulas:['generatorShape'],figure:{page:24,box:[37,5,60,90],caption:'Read G downward from the 100-dimensional vector, then D upward from either input image. Track the first reshape and the single output of D.'},
      check:['What does the discriminator’s scalar output represent for this network?','The predicted probability that the input image is real. Digit class is a different quantity.']},
      {slide:25,end:25,title:'Inspect unconditional samples for plausibility and variety',explain:[
        'The [[25:DCGAN sample grid]] shows digits generated from noise. Some are recognizable and others are ambiguous. Compare them to the task in slide 2 and ask both whether the strokes look plausible and whether the outputs vary.',
        'A visually convincing grid can still omit important regions of the data distribution. Mode collapse is when many different noise inputs produce nearly the same kinds of outputs. To check coverage, draw fresh noise repeatedly and compare digit frequencies with a held-out real sample. Then compare handwriting within each digit. A generator could match every class count by repeating one prototype per class.'
      ],figure:{page:25,box:[31,30,33,57],caption:'Pick two cells you would label with the same digit and compare their strokes. Keep a separate count of ambiguous digits. How much evidence about class coverage can sixteen draws provide?'}}
    ]
  },
  {
    title:'Condition the GAN on a requested class',
    context:'You want a digit 7 now, not just any plausible digit. Give the generator the desired class and let the discriminator judge whether an image is both plausible and compatible with that class.',
    summary:'A conditional GAN supplies a condition to both networks. Training keeps each image paired with the appropriate condition, while the discriminator still predicts authenticity.',
    recall:'The condition is the requested digit. The binary target is which phase’s supervision is being applied. A requested class of 0 is distinct from a fake target of 0.',
    steps:[
      {slide:26,end:27,title:'Separate the digit condition from the authenticity target',explain:[
        m`The [[26:conditional GAN introduction]] supplies a condition $\mathbf y$, such as the desired MNIST label. A one-hot label is a vector with one entry equal to one for the chosen digit and zeros elsewhere. Use the zero-based digit convention from 0 through 9.`,
        m`The [[27:conditional losses]] score $D(\mathbf x\mid\mathbf y)$ for a real pair. For a fake pair, first generate $G(\mathbf z\mid\mathbf y')$, then score that image with its same requested condition $\mathbf y'$. The slide uses $\mathbf y$ in the loss expressions as a generic condition. We write $\mathbf y'$ for the fake branch to make the pairing visible, as in slide 28.`,
        'The discriminator still uses real target 1 and fake target 0. The generator still uses target 1 for a fake, now with the condition provided. A realistic 4 is a poor output for a request to draw a 7 if the discriminator can detect the mismatch.'
      ],formulas:['conditionalD','conditionalG'],
      check:['If a real digit 0 is used in a discriminator update, what is its class condition and what is its binary target?','The condition is the one-hot label for digit zero. Its binary authenticity target is one because the image is real.']},
      {slide:28,end:29,title:'Pair each image with its own condition on both passes',explain:[
        m`The [[28:conditional discriminator pass]] receives a real image with its dataset label $\mathbf y$ and a fake image with the label $\mathbf y'$ used to create it. Keep the generator fixed and learn to distinguish the origins of the image–condition pairs.`,
        m`In the [[29:conditional generator pass]], send both $\mathbf z$ and $\mathbf y'$ to $G$. Then send the generated image and $\mathbf y'$ to the frozen discriminator. The real target in this phase rewards $G$ for producing an image that looks like a convincing instance of the requested digit.`,
        'If the discriminator never received the class condition, the adversarial loss could reward realistic digits even when they do not match the requested class. Passing it to both networks makes a mismatch something the discriminator can learn to detect.'
      ],figure:{page:29,box:[8,20,82,74],caption:'Trace the requested label from the lower middle into G and forward into D. It accompanies the same generated image throughout.'},
      check:['Why give the discriminator the same condition that was used to produce the fake?','It must judge whether the generated image fits the request as well as whether it looks realistic. Scoring a different condition changes the training pair.']},
      {slide:30,end:31,title:'Read the conditioning inputs and compare generated samples',explain:[
        m`The [[30:Keras CGAN figure]] concatenates the 100-value noise vector and the 10-value label before the first generator dense layer. The discriminator takes an image and a learned reshaped representation of its label, concatenated along the channel dimension. The label map has the image’s spatial dimensions so the layers can process the pair together.`,
        'At generation time choose the desired label and draw noise. Change noise while keeping the label fixed to explore variation for that digit. The [[31:CGAN outputs]] show examples with requested classes. They illustrate control without measuring success on every request.'
      ],formulas:['conditionShape'],figure:{page:30,box:[40,3,52,94],caption:'Follow the label into the generator concatenation and into the discriminator’s image–label input. The discriminator still emits a single real-or-fake prediction.'}},
      {slide:32,end:33,title:'Review the training loop and consult the references',explain:[
        'The [[32:references]] point to Goodfellow’s tutorial and Rowel Atienza’s Keras text. Further learning includes original papers for the model and application examples.',
        'At the [[33:end of the deck]], trace one fake image twice. On the first pass describe how D learns its origin. On the second pass explain how G uses that same classifier’s feedback and where a condition would enter each network.'
      ]}
    ]
  }
];

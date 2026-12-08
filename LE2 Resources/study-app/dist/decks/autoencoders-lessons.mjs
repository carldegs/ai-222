const m = String.raw;

export const autoencoderLessons = [
  {
    title: 'Reconstruct an input through a hidden code',
    context: 'Try sketching a ₱100 bill from memory. Which details let someone recognize it even if the sketch misses the fine print? An autoencoder faces a related problem when it redraws an input from a limited internal description.',
    summary: 'An encoder turns an input into a hidden code. A decoder uses that code to reconstruct the input. The input itself provides the target.',
    recall: 'An exact reconstruction for one input can be a success. The shortcut to avoid is an unrestricted copy that works without learning useful structure.',
    steps: [
      {slide:1, end:1, title:'AutoEncoders',
        explain:['Rowel Atienza’s lecture opens with a drawing exercise and develops the idea of reconstruction through a hidden code.']},
      {slide:2, end:2, title:'Compare recall with copying',
        explain:[
          'Try the [[2:memory sketch]]. Sketch the bill before opening the comparison. Then name one large feature you kept and one detail you could not reliably recall.',
          'That surviving information is a representation, a description that captures some properties of the original. The sketch is an analogy. The network learns its own numerical representation by comparing its output with the original example.'
        ]},
      {slide:3, end:5, title:'Trace a digit through the two halves',
        explain:[
          m`Take one MNIST image. MNIST is a collection of handwritten digit images. In the [[3:encoder–decoder definition]], the encoder $f$ converts the image $\mathbf{x}$ to a hidden code $\mathbf{h}$. “Hidden” means it is inside the network, and “latent” is another name for this internal representation.`,
          m`The decoder $g$ sees the code and predicts a reconstruction $\mathbf{r}$. A [[4:block diagram]] uses $\tilde{\mathbf{x}}$ for that output. We use $\mathbf{r}$ from slide 3 here because slide 25 uses $\tilde{\mathbf{x}}$ for a corrupted input. An MLP (multilayer perceptron) mixes input features in dense layers. A CNN (convolutional neural network) learns filters shared across positions, which suits images.`,
          m`Training is self-supervised because the example itself supplies the target $\mathbf{x}$. The decoder tries to reproduce the pixels of the particular 7 fed to the encoder, as in the [[5:16-value code example]]. The digit class is unnecessary.`
        ],
        formulas:['encode','decode'],
        figure:{page:5,box:[3,40,95,37],caption:'Follow the arrows from the original 7 through the 16-number code to the reconstructed 7. Compare the stroke edges on the two ends.'},
        check:['What is the training target when the input is an image of a 7?','The original pixel array of that image. The digit class is unnecessary for this reconstruction objective.']},
      {slide:6, end:7, title:'Explain why the code needs a constraint',
        explain:[
          m`The [[6:identity mapping]] returns every input unchanged. If the network can copy every pixel through without using a meaningful code, reconstruction alone gives it no reason to discover regularities shared across images.`,
          'A bottleneck is a stage that limits what passes through. A code with fewer numbers than the input can encourage the model to prioritize features that help reconstruct the training data. The [[7:handwriting examples]] include tilt, stroke width, and roundness. A particular code coordinate need not correspond cleanly to one of these features.',
          'A good model can reconstruct some examples perfectly. For instance, one number is enough to reconstruct two numbers when they always agree. A powerful model can also memorize a finite training set even with a narrow code. Test the learned behavior on held-out inputs.'
        ],
        check:['If an autoencoder copies one familiar image exactly, has it necessarily learned an identity mapping everywhere?','No. A restricted model can preserve a patterned input exactly. To test the shortcut, look at behavior across different inputs and at whether the code has useful structure.']}
    ]
  },
  {
    title: 'Generate an image by choosing a code',
    context: 'Recognizing a handwritten 7 and drawing a new 7 start from different information. Follow the arrows in the lecture examples, then see what happens when you give the decoder numerical coordinates instead of encoding an existing image.',
    summary: 'A decoder can map chosen latent coordinates to images. A plain reconstruction objective alone gives no reliable recipe for sampling useful codes.',
    recall: 'A plotted grid tests only its displayed region. Ask where a code came from before claiming that a random sample will decode well.',
    steps:[
      {slide:8,end:12,title:'Identify the input and output of the task',
        explain:[
          'The [[8:application divider]] focuses on the decoder by itself. In [[9:digit recognition]], a supplied image is mapped to a class. The [[10:digit generation]] prompt asks for a new image that satisfies “draw a 7.”',
          'For the fruit example, [[11:image captioning]] maps a photo to text. Captioning predicts a sequence and can itself be described as text generation. [[12:text-to-image generation]] reverses the direction and synthesizes a photo from a description. The bare MNIST decoder below takes a latent vector, the numerical code normally passed from encoder to decoder. A text prompt would need to be converted into a form the decoder accepts.'
        ],
        check:['What extra ingredient would a decoder that accepts only a latent vector need to respond to “draw a 7”?','A way to turn that instruction into a suitable code, or an architecture that conditions the decoder on the instruction.']},
      {slide:13,end:14,title:'Read a two-dimensional decoder grid',
        explain:[
          m`The [[13:latent grid]] sets $\mathbf{h}=\mathbf{z}$. The horizontal coordinate is $z_0$ and the vertical coordinate is $z_1$. At each location the instructor feeds both values to the decoder and displays the resulting image. Moving across a row changes one coordinate while holding the other fixed.`,
          'The [[14:noise-to-image diagram]] starts from a supplied code and uses only the decoder. “Noise” here names a randomly chosen latent input. It differs from the pixel noise added to already existing images later in the lecture.',
          'The grid illustrates outputs in the plotted region. Ordinary reconstruction training constrains the decoder mainly where the encoder places training examples. A code drawn far away can still produce a pixel array, and that array may look unlike any digit. To make random generation reliable, a model needs a way to choose promising codes.'
        ],
        formulas:['latent'],
        figure:{page:13,box:[39,6,58,89],caption:'Scan neighboring columns along a single row. The decoder receives the same vertical coordinate throughout that row. The displayed grid gives evidence for the codes it actually queries.'},
        check:['Why can decoding a training image work well while decoding an arbitrary random code works poorly?','The training objective rewards reconstruction at codes produced by the encoder. A random code may land in a region the decoder rarely saw during training.']}
    ]
  },
  {
    title: 'Use the encoder to organize and compress inputs',
    context:'Imagine keeping only two measurements of every digit. You can now put an entire dataset on a scatter plot or transmit those measurements instead of all the pixels. The result depends on what the decoder can recover and what the coordinates retain.',
    summary:'Encoding maps existing images to points. Similar inputs may form clusters, and a smaller code can carry a compressed representation when the receiver has the decoder.',
    recall:'A code-dimension ratio counts numbers. A bit-rate claim also needs a precision or coding assumption and an account of side information.',
    steps:[
      {slide:15,end:16,title:'Compare the scatter plot with the decoder grid',
        explain:[
          m`The [[15:encoder application]] reverses the workflow of the decoder grid. Take a real image $\mathbf{x}$ and place one dot at its encoded coordinates. In the [[16:digit scatter plot]], colors show known digit labels for inspection. The reconstruction objective can learn the codes without those class labels.`,
          'If nearby codes represent images with similar stroke shapes, a region may mostly contain one class. The visible overlap shows that examples from different classes can also encode to nearby points. One way to use the learned features is to keep the encoder output as an input to a later task, such as classification.'
        ],
        figure:{page:16,box:[38,5,57,91],caption:'The outlined region contains many similarly colored points. Compare it with the mixed areas. Each dot here is an encoded example, whereas each cell on slide 13 is a decoded query.'},
        check:['What do you start from to produce a dot on slide 16 and a digit tile on slide 13?','Start from a real image for a dot and encode it. Start from selected numerical coordinates for a tile and decode them.']},
      {slide:17,end:18,title:'Measure the bottleneck in numbers',
        explain:[
          m`The [[17:sender and receiver]] show an encoder at the sender and a decoder at the receiver. Only the code travels through the channel. Both ends need compatible models, and the receiver expands the code back to the full input dimension.`,
          m`The [[18:MNIST sizes]] count $28\times28=784$ pixel values per image and use codes of two or four values. A code smaller than its input is undercomplete. Learning can make the loss concentrate on patterns the decoder can infer, at the cost of details that cannot be recovered from the code.`,
          'Fewer numbers are a start for compression. Compare actual encoded bits when pixels and code values use different precisions. The simple count also assumes the trained model is already available to the receiver.'
        ],
        formulas:['compression'],
        figure:{page:17,box:[15,51,66,42],caption:'The 784-value image on the left and 784-value reconstruction on the right are the same size. The two-value code travels through the middle.'},
        check:['A sender reports a 196-to-1 compression ratio from 784 pixels and four code values. What must you ask before interpreting that number as a saving in bits?','Ask how many bits each pixel and each code value uses, and whether the receiver already has the decoder. The ratio 784/4 counts values only.']}
    ]
  },
  {
    title:'Train for reconstruction and compare with PCA',
    context:'Two reconstructed sevens can look similar and still disagree with the original pixels. To train the encoder and decoder, choose a number that measures those disagreements. Then ask what shapes the model can represent.',
    summary:'Mean squared error averages squared residuals between the input and its reconstruction. A linear undercomplete model fitted with squared error can recover the principal subspace used by PCA.',
    recall:'Divide by the number of components for per-example MSE. In the toy projection, reversing (1, 5) to (5, 1) preserves the code and loses the order. In PCA the retained direction is fitted to the data.',
    steps:[
      {slide:19,end:19,title:'Turn reconstruction errors into a training signal',
        explain:[
          m`The [[19:training objective]] compares the target $\mathbf{x}$ with $g(f(\mathbf{x}))$. A residual is their difference at one coordinate. Mean squared error (MSE) squares each residual and averages across the $d$ coordinates. Squaring prevents opposite signs from cancelling and charges more for a large miss.`,
          'For a two-pixel example, subtract the first output pixel from the first target pixel and repeat for the second pair. Each residual compares matching positions. During training, average the per-example loss over a batch and update both networks to lower it. Larger errors get greater weight under squared loss. A low reconstruction MSE measures pixel agreement under that choice of loss.'
        ],
        formulas:['objective','mse'],
        check:['Why should you square the individual residuals before averaging them?','Two residuals with opposite signs can average to zero even when both are large. The squared residuals contribute positive penalties.']},
      {slide:20,end:20,title:'Compare a flat subspace with a curved reconstruction',
        explain:[
          '[[20:Principal component analysis (PCA)]] finds orthogonal directions of greatest variation after centering the data, which means subtracting the mean. Keeping a few directions gives a flat linear subspace through the centered origin. Singular value decomposition (SVD) is a matrix factorization that can compute those directions from centered data.',
          'With centered data, linear encoder and decoder, a code of the same dimension as the number of retained principal components, and a global minimum of squared reconstruction error, the fitted reconstruction spans a principal subspace. The code axes themselves can be rescaled or mixed while the decoder compensates. If eigenvalues tie at the cutoff, several optimal subspaces are possible.',
          'Nonlinear parts can describe a curved set of reconstructions. They can fit data with curved structure more efficiently than a flat line, but performance also depends on training and generalization. In the lab, the square is the closest point on the diagonal to the input dot. Moving the input along the diagonal changes the code. Moving it perpendicular to the diagonal leaves the average unchanged. This decoder keeps one direction of variation and loses the other.'
        ],
        formulas:['toy'],
        lab:'bottleneck',
        check:['Why can a linear autoencoder and PCA reconstruct the same points yet give different coordinates for them?','The reconstruction depends on the encoder and decoder together. The encoder can change coordinates within the same retained subspace if the decoder applies the inverse change.']}
    ]
  },
  {
    title:'Read stochastic encoders and decoders',
    context:'One code may be consistent with several slightly different images. A stochastic decoder can describe that uncertainty with a distribution. Start by asking which quantity is observed, which is sampled, and which is scored.',
    summary:'The encoder describes possible codes conditional on the input. The decoder describes possible reconstructions conditional on a code. Training rewards probability assigned to the observed target.',
    recall:'Each conditional has a direction. The negative log scores the decoder at the observed data after obtaining a code.',
    steps:[
      {slide:21,end:21,title:'Replace fixed maps with conditional distributions',
        explain:[
          m`A deterministic map always returns the same result for a fixed input. The [[21:stochastic encoder]] specifies a conditional distribution $p_{\mathrm{enc}}(\mathbf{h}\mid\mathbf{x})$, so the same observed input can give different sampled codes. The stochastic decoder specifies $p_{\mathrm{dec}}(\mathbf{x}\mid\mathbf{h})$, a distribution over possible reconstructed data values.`,
          m`A conditional distribution describes an uncertain quantity given a fixed one. When we score an example, $\mathbf{x}$ in the decoder term is the particular observed training target. When we generate, a decoder draw is a new value $\mathbf{r}$.`
        ],
        formulas:['encoderDist','decoderDist']},
      {slide:22,end:22,title:'Score the observed input given a sampled code',
        explain:[
          m`In the [[22:graphical model]], first follow the arrow from $\mathbf{x}$ to $\mathbf{h}$ and then from $\mathbf{h}$ to $\mathbf{r}$. The decoder can draw a reconstruction, but to train it with negative log-likelihood we evaluate its distribution at the original $\mathbf{x}$.`,
          m`For a particular code, a larger probability assigned to the same discrete target produces a smaller negative log. With a continuous decoder the expression uses the probability density at the observation. If the encoder samples codes, averaging this loss over its draws estimates the expected loss for that input.`
        ],
        formulas:['nll','expectedLoss'],
        figure:{page:22,box:[20,25,62,68],caption:'Read the labels on the arrows as conditional distributions. The decoder arrow points to a reconstruction, and its distribution is evaluated at the observed target during training.'},
        check:['For one sampled code, which costs less: giving the observed image probability 1/2 or giving it 1/4?','Probability 1/2 costs less. The respective losses are log 2 and log 4, and the natural log increases with its argument.']}
    ]
  },
  {
    title:'Denoise a corrupted input with a clean target',
    context:'A digit can still be recognizable after speckling its pixels. To teach a network to restore it, start from a clean training image, hide or disturb some information, and keep the original on the target side of the loss.',
    summary:'A denoising autoencoder encodes a corrupted observation and learns to reconstruct the clean example from which it was produced.',
    recall:'Read the two paths from the original. One enters the corruption process, and the other goes directly to the clean target in the loss.',
    steps:[
      {slide:23,end:24,title:'Tell the input and the target apart',
        explain:[
          'The [[23:applications divider]] introduces tasks that deliberately change what the encoder sees. In the [[24:noisy digit example]], the model receives the noisy image and should output an estimate of the underlying clean digit.',
          m`Write $\tilde{\mathbf{x}}$ for the corrupted input and $\mathbf{x}$ for the clean original. You can create these pairs from unlabeled images by adding noise or masking values. Copying the encoder input would preserve the damage and usually incur a positive clean-target loss.`
        ]},
      {slide:25,end:27,title:'Build a corrupted–clean training pair',
        explain:[
          m`The [[26:denoising graph]] starts from a clean training image $\mathbf{x}$. The corruption rule $C(\tilde{\mathbf{x}}\mid\mathbf{x})$ describes how to generate one noisy view from that image. Encode the noisy view, decode the code, and compare the result to the original.`,
          m`The [[27:reconstruction distribution]] assumes a deterministic encoder for the displayed equality. Once $\tilde{\mathbf{x}}$ is fixed, its code is fixed. The clean reconstruction distribution is therefore the decoder distribution at that code. With a sampled encoder, the distribution instead averages the decoder over the possible codes.`,
          'Learning a conditional restoration rule helps on the kinds of corruption seen during training. If a corruption removes information, the remaining evidence may support several clean originals. The method estimates a plausible restoration from learned structure.'
        ],
        formulas:['corruption','denoising','reconstructionDist'],
        figure:{page:26,box:[23,22,64,74],caption:'Trace the branch through “Add noise” to the encoder. Then follow the other branch from the clean image directly to the loss.'},
        check:['Where is the clean image used once the noisy training input has been created?','It supplies the target at the loss. The encoder only receives the noisy view in this objective.']},
      {slide:28,end:28,title:'Read the MNIST result in groups of three',
        explain:[
          'In the [[28:MNIST comparison]], each group shows an original row, a corrupted row, then a denoised row. In one column, compare the first and last rows to judge what digit shape survived. Compare the middle and last rows to see which noise was removed.',
          'This is visual evidence for the displayed examples and corruption. To judge performance on unfamiliar corruption, compare against held-out clean targets under that new corruption process.'
        ],
        figure:{page:28,box:[29,19,43,79],caption:'Within each set of three rows, compare the same column across the original, corrupted, and reconstructed images.'}}
    ]
  },
  {
    title:'Recover plausible colors from grayscale',
    context:'A grayscale photo keeps brightness patterns. A blue object and a red object can have the same brightness, so a model has to infer plausible colors from remaining cues such as texture and scene context.',
    summary:'Colorization removes color on the encoder side and uses the original colors as the target. The grayscale view can be consistent with several distinct color images.',
    recall:'Squared loss can favor an average of plausible colors. A plausible prediction can disagree with the actual original.',
    steps:[
      {slide:29,end:30,title:'Treat removed color as missing information',
        explain:[
          'The [[29:landscape pair]] shows structure preserved by grayscale: the mountain outline, field texture, and relative brightness. Those clues may suggest blue sky or green crops. They do not uniquely specify the original colors.',
          m`The [[30:colorization graph]] uses the same two-path setup as denoising. Now $C$ removes color, so $\tilde{\mathbf{x}}$ is the grayscale observation and $\mathbf{x}$ is the original color image. The decoder reconstructs color from features of the grayscale view. The target comes from the original training photo.`,
          'A deterministic decoder makes the same prediction each time it sees the same code. Suppose two colors coded by 0 and 2 occur equally often for one grayscale input. Predicting 1 gives mean squared error 1, while always predicting 0 gives mean squared error 2. An average can win under pixel loss even if neither original used the average color.'
        ],
        figure:{page:29,box:[1,15,98,82],caption:'Compare the mountain and field across the two panels. The grayscale version keeps the shapes and texture while making the original hue ambiguous.'},
        check:['If two differently colored objects yield the same grayscale pixels, can one deterministic decoder always return the actual original?','No. A fixed observed input gives one output, and only one of the different originals could match that output exactly.']},
      {slide:31,end:32,title:'Evaluate the results and review the workflow',
        explain:[
          'The [[31:CIFAR-10 examples]] show ground-truth color, grayscale input, and predicted color. Read the same position across panels and check whether the model preserves the structure and assigns plausible colors. Judging exact recovery for the entire dataset would take a broader evaluation.',
          'At the [[32:closing slide]], try tracing what reaches the encoder, what reaches the decoder, and what the loss compares. Ordinary reconstruction, denoising, and colorization change the relationship between the observation and the target.'
        ],
        figure:{page:31,box:[1,32,98,57],caption:'Choose one tile and follow it across the three panels. Ground truth is on the left, the grayscale input is in the middle, and the model prediction is on the right.'}}
    ]
  }
];

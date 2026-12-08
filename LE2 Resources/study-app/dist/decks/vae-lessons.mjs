const m = String.raw;

export const vaeLessons = [
  {
    title:'Why give an autoencoder a probability model?',
    context:'An ordinary autoencoder learns to reconstruct an image from its code. If you want to draw a face from scratch, where do you get a plausible code? A variational autoencoder supplies a rule for drawing codes and a model for what they produce.',
    summary:'A VAE models images through latent variables and learns an encoder that estimates those variables from observed data.',
    recall:'Keep the two directions straight. Inference starts with an image. Generation starts with a sampled code.',
    steps:[
      {slide:1,end:1,title:'Variational Autoencoder',
        explain:['Rowel Atienza’s lecture develops a probability model for autoencoding, then uses it to explain generation, conditional generation, and disentanglement.']},
      {slide:2,end:3,title:'Identify the role of a latent variable',explain:[
        m`The [[2:generative-model landscape]] puts variational autoencoders (VAEs), generative adversarial networks (GANs), diffusion models, and flow models in the same broad family. A generative model specifies a process for creating data that resemble the examples it learned from.`,
        m`In the [[3:comparison]], $\mathbf{x}$ is the observed image and $\mathbf{z}$ is a latent variable, a numerical description that the training data do not directly provide. A VAE gives $\mathbf{z}$ a probability distribution and models what images are plausible for a given code. An encoder learns to infer plausible codes from an observed image.`,
        'The GAN column presents maximum likelihood as background for modeling data. A standard GAN instead trains a generator against a discriminator, a model that tries to tell real examples from generated ones. For the VAE’s practical marginal-likelihood calculation, follow the decoder-times-prior form on slide 9.'
      ]},
      {slide:4,end:5,title:'Compare outputs without confusing them with objectives',explain:[
        'The [[4:Very Deep VAE examples]] include faces and a sequence that builds up details at increasing resolution. The slide crosses out a blanket claim that VAE outputs are blurry. The architecture and the likelihood used to score pixels both affect output quality.',
        'The [[5:face comparison]] shows example outputs produced by different models. Treat these as illustrations of what each method can produce. A controlled comparison would also specify the data, metric, and sampling procedure.'
      ],figure:{page:4,box:[47,22,50,72],caption:'Compare the generated faces at the top with the progression across resolutions in the lower strip. The example illustrates a very deep VAE.'}},
      {slide:6,end:6,title:'Ask what an observed image tells you about a code',explain:[
        'The [[6:mango example]] starts with a visible image and asks about an unobserved attribute, ripeness. If the picture is ambiguous, several ripeness values can remain plausible. Representing those possibilities as a distribution lets a model carry uncertainty into a decision, such as whether to harvest.',
        'This is the inference direction, from observations to possible hidden causes. A generic VAE has no built-in label that identifies a particular coordinate as ripeness. An application would need to establish how the inferred code relates to that decision.'
      ],check:['Which direction is inference in the mango example?','Start from the observed picture and infer plausible values of an unobserved attribute. Generation starts from latent information and produces an observation.']}
    ]
  },
  {
    title:'Build the model and approximate its posterior',
    context:'Suppose several hidden settings can produce a similar image. To find their relative plausibility after seeing the image, first describe how the model generates that image, then apply Bayes’ rule.',
    summary:'Multiply the prior and decoder to obtain the joint. Integrate the latent variable out for evidence. A learned encoder approximates the posterior when normalization is hard.',
    recall:'The decoder joint can be evaluated at a chosen pair even when the marginal and the exact posterior are expensive to compute.',
    steps:[
      {slide:7,end:8,title:'Separate a joint distribution from its marginal',explain:[
        m`The [[7:joint distribution]] gives a density for an image and a code together. The model parameter $\theta$ sets the decoder’s behavior. The marginal $P_\theta(\mathbf{x})$ accounts for all the codes that could produce the same observation. This marginal is also called the evidence for an observed input.`,
        'Marginalizing means integrating over a continuous hidden variable, or summing over a discrete one. The joint has a useful factorization, but the integral can remain difficult when many code coordinates influence the decoder.',
        'The [[8:CelebA attribute examples]] suggest glasses, smiles, and hairstyles as possible sources of image variation. A code can represent a mixture of these properties. A separate coordinate per named attribute is an additional goal, explored later under disentanglement.'
      ],formulas:['marginal'],figure:{page:8,box:[22,5,71,86],caption:'Compare faces across the attribute groups. These are human-labeled examples of variation, useful for imagining what a code could encode.'}},
      {slide:9,end:9,title:'Go from prior and decoder to posterior',explain:[
        m`The [[9:generative factorization]] starts with a prior $P(\mathbf{z})$, the distribution before observing an image. The decoder $P_\theta(\mathbf{x}\mid\mathbf{z})$ gives a likelihood for the particular observation under each code. Multiply them to obtain the joint. Bayes’ rule divides that product by the evidence to normalize the posterior $P_\theta(\mathbf{z}\mid\mathbf{x})$.`,
        'A probability density assigns relative plausibility at each continuous value. The probability of an interval is the integral of the density over that interval. We will also use small discrete examples where densities become probability masses and integrals become sums.',
        'The slide points out a possible shortcut: if the decoder gives the same likelihood at every code for each image, then the image never changes the prior into a different posterior. The code then carries no modeled information about that input.'
      ],formulas:['joint','bayes'],
      check:['Why is multiplying the decoder likelihood by the prior insufficient to obtain a normalized posterior?','The product is the joint. Dividing by the evidence normalizes the weights so they sum or integrate to one across codes.']},
      {slide:10,end:12,title:'Let the encoder predict a distribution for each image',explain:[
        m`The [[10:variational encoder]] $Q_\phi(\mathbf{z}\mid\mathbf{x})$ is a distribution chosen from a family we can compute and sample. Its parameters depend on the image through a neural network with weights $\phi$. Training fits that network so the distribution acts as an approximation to the model posterior.`,
        m`The [[11:Gaussian assumption]] gives each coordinate a mean $\mu_j(\mathbf{x})$ and a positive standard deviation $\sigma_j(\mathbf{x})$. In the usual covariance notation the diagonal entries are the variances $\sigma_j^2$. This spells out the convention used below for slide 11, which describes $\sigma$ as standard deviation. A diagonal Gaussian has independent coordinate draws for a fixed image. Across many differently encoded images, the pooled codes can still have dependencies.`,
        'In the [[12:graphical model]], follow the left arrow to a distribution and sample a code. The right arrow then gives a distribution over reconstructions. You can score the original image under that distribution.'
      ],formulas:['encoder'],figure:{page:12,box:[20,24,64,52],caption:'Trace the observed image on the left into the encoder distribution, then follow the sampled code through the decoder on the right.'},
      check:['Does the encoder give one fixed code for an image?','For a fixed image and fixed weights it gives fixed Gaussian parameters. Individual sampled codes can differ.']}
    ]
  },
  {
    title:'Derive the evidence lower bound',
    context:'You would like to give an observed image high probability, but computing its evidence requires integrating out an entire latent space. Start with the gap between the approximate and true posterior and rearrange it into an objective you can evaluate.',
    summary:'The evidence equals the ELBO plus a nonnegative posterior KL gap. The usable ELBO is the expected decoder log-likelihood minus KL to the prior.',
    recall:'Keep the right-hand argument of each KL visible. The posterior controls bound tightness, while the prior appears in the objective you calculate.',
    steps:[
      {slide:13,end:13,title:'Write the posterior gap and substitute Bayes’ rule',explain:[
        m`The [[13:posterior KL]] uses Kullback–Leibler (KL) divergence, the average log ratio under its first distribution. The order matters. Here draw a code from $Q_\phi$ and compare the log density it gives that code to the log density from $P_\theta(\mathbf{z}\mid\mathbf{x})$. The result is nonnegative and zero when the distributions agree almost everywhere.`,
        m`An expectation $\mathbb E_Q$ averages over the encoder distribution for this particular image. For a discrete example, weight each term by its probability. For continuous codes it is a density-weighted integral. Training can estimate some expectations by averaging draws.`,
        'Use Bayes’ rule inside the log. A product becomes a sum of logs, and a denominator contributes a minus sign. The posterior log is subtracted in KL, so the evidence log becomes positive. It is fixed as the code varies and can move outside the expectation.'
      ],formulas:['posteriorKL','logBayes','expandKL'],
      check:['Why does log evidence move outside the expectation after the substitution?','The expectation varies the latent code while the observation stays fixed. Evidence depends on that observation, so it is constant inside the expectation.']},
      {slide:14,end:15,title:'Rearrange into a lower bound that can be optimized',explain:[
        m`The [[14:core equation]] moves the posterior KL to the evidence side. On the other side, group $\log Q_\phi(\mathbf{z}\mid\mathbf{x})-\log P(\mathbf{z})$ under its expectation to obtain the prior KL. The expectation is essential. A single log ratio at one sampled code is only the term being averaged.`,
        'Evidence Lower Bound (ELBO) means a number at most as large as the log evidence for the same image and model. The gap is posterior KL. Imagine two codes that were equally likely before seeing an image. The image makes one code three times as likely as the other. An encoder that returns those updated odds makes the bound tight. Its KL to the prior is still positive because the original odds were even.',
        m`The [[15:optimization interpretation]] improves the encoder fit for a fixed decoder when the bound gets tighter. During practical joint training, the model and its true posterior can also move. Limited encoder capacity or incomplete optimization can leave a nonzero gap. The usable side scores reconstruction and charges a separate KL to the chosen prior.`
      ],formulas:['boundIdentity','elbo'],figure:{page:14,box:[2,30,96,64],caption:'The left-side KL compares to the true posterior. The right-side KL compares to the prior. Use the two destinations to keep their roles separate.'},
      check:['When is the bound tight, and which KL do you compute to optimize the practical objective?','The bound is tight when the encoder equals the true posterior. The practical ELBO uses KL from the encoder to the prior.']}
    ]
  },
  {
    title:'Turn the ELBO into a trainable loss',
    context:'A training loop usually minimizes a loss. Starting from the ELBO, take its negative and identify what each part costs. The decoder distribution decides the reconstruction penalty, and the Gaussian encoder lets you compute the prior penalty exactly.',
    summary:'Negative ELBO equals reconstruction negative log-likelihood plus prior KL. Fixed-variance Gaussian and independent Bernoulli decoders give different pixel losses.',
    recall:'Zero mean and unit variance match the standard normal prior. If you divide the reconstruction sum by the number of pixels, divide the prior KL by that count too to preserve the original weighting.',
    steps:[
      {slide:16,end:16,title:'Choose a decoder likelihood and read its reconstruction cost',explain:[
        m`The [[16:decoder term]] draws codes from the encoder for the image being reconstructed. It then scores that same observed image under $P_\theta(\mathbf{x}\mid\mathbf{z})$. Changing from a maximized score to a minimized loss reverses its sign.`,
        'A Gaussian decoder with fixed variance shared across pixels gives a squared-error sum times a constant, plus an additive constant independent of the learned mean. A mean squared error changes the scale again by dividing by the number of pixels. Keep reconstruction and KL scaling consistent if you want the same objective.',
        'For a factorized Bernoulli decoder, each binary pixel has a decoder probability of being one. The negative log-likelihood becomes binary cross-entropy (BCE). A black pixel and a white pixel use complementary probabilities under the same convention.'
      ],formulas:['reconLoss','gaussianRecon','bernoulliRecon'],
      check:['Which assumption gives binary cross-entropy in the lecture?','Independent Bernoulli outputs with predicted probabilities for binary pixel values.']},
      {slide:17,end:17,title:'Compute the prior KL for a diagonal Gaussian',explain:[
        m`The [[17:Gaussian prior]] is isotropic, meaning its covariance is the same in every direction. The standard choice $P(\mathbf{z})=\mathcal N(\mathbf{0},I)$ is centered at zero with unit variance per coordinate. The encoder covariance is diagonal and may use a different standard deviation at each coordinate.`,
        m`The slide writes the negative KL. The cards derive positive KL, the term added to the loss. For one coordinate, subtract the prior log density from the encoder log density. The Gaussian normalizing constants cancel except for the standard-deviation factor. Under the encoder, the average squared centered deviation is $\sigma_j^2$, while the average squared uncentered value is $\sigma_j^2+\mu_j^2$.`,
        m`After taking the expectation, use $2\log\sigma_j=\log(\sigma_j^2)$ and sum across independent coordinates. Slide 17’s log is read as log variance. At zero mean and unit variance the whole penalty vanishes. Moving a variance either below or above one can increase it.`
      ],formulas:['gaussianRatio','gaussianMoments','gaussianKL']},
      {slide:18,end:18,title:'Add the two costs using one sign convention',explain:[
        m`The [[18:VAE loss]] combines the reconstruction cost $\mathcal L_R$ with the positive prior cost $\mathcal L_{KL}$. Minimizing this sum is exactly maximizing the ELBO when the reconstruction term is the matching negative log-likelihood and the weights and reductions agree.`,
        'An encoder tied tightly to the prior pays less KL but can send less information about the observation to the decoder. A code that carries detailed input information may improve reconstruction and incur a larger prior cost. The objective makes the network trade these effects. To compare implementations, check which quantities each one averages. Dividing the whole per-image loss by the pixel count keeps the ranking of models. Dividing only the reconstruction sum makes each unit of KL count more relative to a pixel error.'
      ],formulas:['vaeLoss'],
      check:['Can KL be zero while reconstruction is poor?','Yes. An encoder that outputs the prior incurs zero KL for that image, even if the decoder assigns the actual image a low likelihood.']}
    ]
  },
  {
    title:'Backpropagate through a reparameterized sample',
    context:'The decoder must receive a random code, and the encoder still needs a training signal from reconstruction. The reparameterization trick keeps the randomness and makes the path from encoder parameters to the sampled code differentiable.',
    summary:'Draw parameter-free standard-normal noise and transform it using the encoder mean and standard deviation. Use the prior directly for unconditional generation.',
    recall:'For one sampled noise value, the derivative with respect to the mean is one and the derivative with respect to standard deviation equals the noise.',
    steps:[
      {slide:19,end:20,title:'Locate the two gradient paths',explain:[
        m`The [[19:training diagram]] sends encoder outputs $\boldsymbol\mu$ and $\boldsymbol\sigma$ to both the KL term and the Sampling block. The KL calculation can differentiate directly through the parameters. The decoder also needs a code for a forward pass so the reconstruction can be scored.`,
        'The [[20:gradient issue]] concerns a sampling operation treated as an opaque draw from a parameter-dependent distribution. Automatic differentiation then has no ordinary path through the draw to the encoder parameters. This motivates a differentiable representation of the same Gaussian draw. Other gradient estimators exist for stochastic models.'
      ],figure:{page:19,box:[36,20,28,76],caption:'Follow the direct path from the encoder parameters into KL, and the separate path through Sampling into the decoder and reconstruction loss.'}},
      {slide:21,end:22,title:'Draw noise once and differentiate the transform',explain:[
        m`The [[21:reparameterization rule]] draws $\boldsymbol\epsilon$ from a standard normal independent of $\phi$. Multiply each noise value by the corresponding standard deviation in $\boldsymbol\sigma$ and add the corresponding mean in $\boldsymbol\mu$. This scaling gives the desired variance and the shift sets the mean.`,
        m`The [[22:side-by-side diagrams]] put the random draw on its own branch. For one draw, treat $\epsilon_j$ as fixed during the backward pass. By the chain rule, the reconstruction gradient can now reach both encoder outputs through ordinary addition and multiplication. A new noise draw can be used on a later forward pass.`,
        m`If $\epsilon_j=0$, changing $\sigma_j$ leaves this particular sampled coordinate unchanged. Other draws and the direct KL term can still give a training signal for the scale.`
      ],formulas:['sample','sampleGradients'],lab:'reparameterization',
      figure:{page:22,box:[18,21,66,74],caption:'On the right, trace independent noise into the multiplication node, then add the encoder mean. The KL branch still uses the original parameters.'},
      check:['With the same positive noise draw, what happens to the sampled coordinate if standard deviation increases?','It moves upward because the change is the increase in standard deviation times the fixed positive noise value.']},
      {slide:23,end:23,title:'Draw from the prior when generating from scratch',explain:[
        m`The [[23:decoder testing diagram]] has no observed image to encode. Draw $\mathbf z$ directly from $P(\mathbf z)$ and use the decoder distribution to generate an observation. A figure may show the decoder mean or draw a representative sample, depending on how outputs are displayed.`,
        'If instead you want to reconstruct a particular image, you still need that image and the encoder during evaluation. Tracing where the code comes from distinguishes unconditional generation from reconstruction.'
      ],formulas:['generate']}
    ]
  },
  {
    title:'Read encoded clouds and decoded grids',
    context:'A scatter plot and a grid of handwritten digits both have latent axes, but one starts with actual data and the other starts with chosen coordinates. Identify their inputs before drawing conclusions about generation.',
    summary:'An encoded cloud shows where input images are mapped. A decoded grid probes model outputs at regularly spaced coordinates.',
    recall:'Different axis ranges can change how compact two clouds look. Neither plot establishes exact prior matching by itself.',
    steps:[
      {slide:24,end:25,title:'Distinguish the two pictures of latent space',explain:[
        'In the [[24:MLP VAE scatter plot]], the coordinate locations represent encoded examples. The color scale identifies MNIST digits for comparison. The slide does not specify whether the points show posterior means or samples, so read the geometry rather than treating it as a measured posterior density.',
        'In the [[25:MLP decoder grid]], each tile is the output at a selected coordinate pair. The first axis changes along a row and the second changes down a column. An evenly spaced grid is a probe of the decoder across a region. A standard normal draw would visit central coordinates much more often than extremes.'
      ],figure:{page:25,box:[43,5,52,92],caption:'Follow one row across the grid. The plotted digit shape changes as the horizontal latent coordinate varies.'},
      check:['Which plot would you use to see what the decoder does at a coordinate that no training image reached?','Use the decoded grid, which intentionally queries selected coordinates even when no training example landed there.']},
      {slide:26,end:27,title:'Compare an ordinary autoencoder with a VAE',explain:[
        'On the [[26:side-by-side scatter plots]], check the tick marks. The ordinary autoencoder panel spans a different numerical range from the VAE. Its reconstruction objective alone gives the code no specified prior, so a scale change can be absorbed by the decoder.',
        'The [[27:decoder grids]] do compare outputs at selected positions. Look at places where digits change class or become ambiguous. A prior penalty encourages compatibility with a chosen sampling distribution. Finite training and limited models can still leave regions with poor outputs.'
      ],figure:{page:26,box:[2,23,94,75],caption:'Read the axis values before comparing the two point clouds. The same screen distance need not represent the same latent distance.'},
      check:['Two scatter plots fill the same width on screen. The horizontal axes span −2 to 2 and −20 to 20. What can you conclude about equally wide clusters on the plots?','A cluster occupying the same fraction of each plot spans ten times as many coordinate units on the second. Read the scales and probe what the decoders produce before comparing how much digit shape changes.']},
      {slide:28,end:29,title:'Apply the same reading to the convolutional model',explain:[
        'The [[28:CNN VAE scatter plot]] uses a convolutional network, whose filters share weights across image locations. The class regions look different from those of the fully connected model. A different encoder can learn a different coordinate system for the same task.',
        'The [[29:CNN decoder grid]] lets you compare how the output changes nearby. Use the paired figures to ask which regions are populated by data and what happens when the decoder is probed between those regions.'
      ]}
    ]
  },
  {
    title:'Condition generation on a requested digit',
    context:'An unconditional decoder can produce a digit, but you cannot directly request a 7 from its prior. A conditional VAE supplies the class as a separate input so the code can carry within-class variation.',
    summary:'A conditional VAE supplies the condition to the encoder and decoder and uses a conditional prior. The lecture chooses the same standard Gaussian for each label.',
    recall:'The reconstruction-plus-KL form stays the same. The distributions and the evidence now condition on the supplied information.',
    steps:[
      {slide:30,end:30,title:'Track the condition through training and generation',explain:[
        m`The [[30:conditional VAE equation]] introduces $c$, known information such as an MNIST digit label. During training, $Q_\phi(\mathbf z\mid\mathbf x,c)$ sees the image and its condition. The decoder scores $P_\theta(\mathbf x\mid\mathbf z,c)$, and KL compares the encoder to $P(\mathbf z\mid c)$.`,
        m`The slide keeps the same standard normal prior for every condition, so in this example the draw does not depend on $c$. The general conditional model can give different prior distributions to different conditions. During generation, choose $c$, draw from its prior, and supply both to the decoder.`,
        '“No change” on the slide refers to the objective’s reconstruction-plus-KL structure. Conditioning changes which data are supplied to the networks and which distributions appear in the terms.'
      ],formulas:['conditionalBound','conditionalGenerate'],
      check:['How can two images be generated with the same requested digit class but different styles?','Keep the condition fixed and use different code draws. The decoder can change style while receiving the same class signal.']},
      {slide:31,end:34,title:'Read class overlap and within-class variation',explain:[
        'The [[31:colored point cloud]] follows the conditional model. The digit colors are heavily mixed. This is compatible with the decoder receiving the class separately. The plot alone cannot show that the code carries zero class information.',
        'The output grids on [[32:digits 0 to 2]], [[33:digits 3 to 5]], and [[34:digits 6 to 9]] hold the class fixed within each panel. Walk along a row of one grid to inspect changes in slant or shape. Then hold the grid coordinates fixed across two panels and compare what changing the label does.'
      ],figure:{page:32,box:[1,27,96,52],caption:'The three panels condition on 0, 1, and 2. Compare the same grid location across panels to change the label while holding the queried latent coordinates fixed.'},
      check:['Why can the colored classes overlap in latent space without forcing the conditional decoder to mix them up?','The decoder is also told the desired class. The same location can produce a different digit when the class input changes.']}
    ]
  },
  {
    title:'Use β-VAE to trade reconstruction for prior pressure',
    context:'Suppose moving one code coordinate changes the tilt of a 0 while its thickness stays about the same. That is the behavior disentanglement aims for. Increase the cost of deviation from the prior and inspect which kinds of variation remain.',
    summary:'β-VAE weights the KL term more heavily to change the information tradeoff. Compare matched latent traversals and reconstruction when choosing the weight.',
    recall:'A large β can make the decoder ignore a latent coordinate. A narrow plotted cloud is different from proof of an informative, disentangled code.',
    steps:[
      {slide:35,end:35,title:'Define disentanglement in terms of controlled changes',explain:[
        'The [[35:disentanglement slide]] asks whether a factor of variation can be changed independently of other factors. For images, useful examples include rotation, stroke thickness, or scale. A factor can occupy a whole subspace, meaning a set of directions, rather than exactly one coordinate.',
        'A latent traversal holds most coordinates fixed and varies a chosen direction. If one property changes consistently while others remain stable, the traversal is evidence for this kind of separation. Independent Gaussian sampling for a fixed observation alone does not establish semantic independence.'
      ]},
      {slide:36,end:37,title:'Change the weight and predict what the model may drop',explain:[
        m`The [[36:β-VAE loss]] multiplies the prior KL by $\beta$. At $\beta=1$ it reduces to the same reconstruction-plus-KL weighting for a VAE, or for the corresponding conditioned model if $c$ is supplied.`,
        m`Increasing $\beta$ makes a departure from the prior more expensive. For a standard normal prior, the KL preference is for means near zero and standard deviations near one. For example, a standard deviation of $1/2$ moves up toward one if all else is fixed and only its KL is lowered. Extra pressure can restrict how much information the code carries, with no guarantee of meaningful axes.`,
        'The [[37:trial-and-error slide]] points to comparing several weights. Use held-out reconstructions and matched traversals. If a factor that matters stops changing the decoder output, a stronger penalty may have discarded useful information.'
      ],formulas:['betaLoss'],
      check:['If β increases while both candidate models are held fixed, which candidate’s loss increases more?','The one with the larger prior KL, because only the weighted KL part grows with β.']},
      {slide:38,end:41,title:'Compare the clouds with the actual traversals',explain:[
        m`The [[38:β=7 scatter plot]] has visible spread in both directions. The [[39:β=10 scatter plot]] concentrates near a vertical line. The horizontal spread of the plotted codes shrinks sharply. A picture of code locations does not establish the per-image posterior standard deviation.`,
        m`Compare [[40:β=7 traversals]] with [[41:β=10 traversals]]. In the second pair, digits vary more noticeably across rows than along many individual rows. This gives evidence that the decoder uses the horizontal coordinate less in that run under the stronger KL penalty.`,
        'As a supplement, the Locatello et al. paper in Further learning explains why recovering meaningful factors from unlabeled data needs assumptions about the model or the data. Use the visual comparison as evidence about a trained run.'
      ],figure:{page:41,box:[17,18,79,72],caption:'Stay in one row and compare outputs across columns, then compare rows at one column. If one direction barely changes the result, it may carry little useful information for that output.'},
      check:['Why can a visually narrower scatter plot coincide with worse reconstructions?','A stronger KL penalty can remove information from a coordinate. When the decoder loses clues about an image, the reconstructed output may lose detail.']},
      {slide:42,end:43,title:'Connect the lecture to its references',explain:[
        'The [[42:reading list]] points to the original VAE and conditional-model papers and a VAE tutorial. Further learning links each reading to the part of the lecture it explains.',
        'At the [[43:end of the deck]], try explaining one observation three ways: where the encoder puts it, what the decoder can reconstruct, and how changing the prior penalty can change both.'
      ]}
    ]
  }
];

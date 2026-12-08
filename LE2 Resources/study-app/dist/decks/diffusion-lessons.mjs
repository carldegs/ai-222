const m = String.raw;

export const diffusionLessons = [
  {
    title:'Turn a draw from noise into a draw from data',
    context:'You can sample Gaussian noise easily. The training set shows what plausible digits look like. How can a model transform the whole distribution of noise draws into a distribution that resembles those examples?',
    summary:'A probability path connects a simple source distribution to the target data distribution through a family of intermediate distributions.',
    recall:'Distinguish a single sample trajectory from the distribution of all trajectories at a given time.',
    steps:[
      {slide:1,end:1,title:'Flow Matching and Diffusion Models',explain:['Rowel Atienza’s lecture uses the introductory notes by Peter Holderrieth and Ezra Erives and extends the discussion to robot policies.']},
      {slide:2,end:3,title:'Distinguish the source, the data, and the learned distribution',explain:[
        m`The [[2:problem formulation]] names the starting distribution $p_{\mathrm{init}}$ and the target $p_{\mathrm{data}}$. Use $X_t$ for the modeled state at time $t$, and use $z$ for a clean training example. In this first part, time runs from noise at $t=0$ to data at $t=1$.`,
        m`The [[3:training and inference slide]] assumes access to examples drawn from $p_{\mathrm{data}}$. During inference the model starts from a fresh noise draw. Its fitted dynamics define a learned endpoint distribution, which the slide denotes by $p_{\mathrm{data}}^\theta$. The goal is to bring that distribution close to the data distribution.`
      ]},
      {slide:4,end:5,title:'Read a probability path as snapshots of a population',explain:[
        'In the [[4:probability-path figure]], the source cloud and digit grid show opposite endpoints. A probability path gives the distribution of samples at each intermediate time. A trajectory is the history of one sample as it moves between those endpoints.',
        'The [[5:models and inference divider]] leads to two ways of creating trajectories. An ordinary differential equation moves a sample using a velocity field. A stochastic differential equation also introduces randomness along the path.'
      ],figure:{page:4,box:[8,33,80,58],caption:'Read from the Gaussian sketch to the digit samples. The sketches represent populations at the two endpoints.'},
      check:['What does a probability path describe at a single time?','It describes the distribution across samples at that time. An individual trajectory gives only one sample location.']}
    ]
  },
  {
    title:'Follow an ODE velocity field with Euler steps',
    context:'Picture a field of arrows. Starting from one dot, move according to the arrow at your current location and time, then look up the next arrow. This distinguishes the velocity a network predicts from the endpoint a solver produces.',
    summary:'An ODE assigns a velocity at each time and location. The flow map follows that velocity from an initial value. Euler repeatedly applies the local velocity over small time steps.',
    recall:'Re-evaluate the velocity at the new state and time. With n equal steps of size 1/n, apply n updates.',
    steps:[
      {slide:6,end:8,title:'Read the velocity field at a state and time',explain:[
        m`The [[6:flow models divider]] introduces the [[7:trajectory]] $t\mapsto X_t$. At each time it returns one point in $D$ dimensions. The [[8:vector field]] $u_t(x)$ supplies one instantaneous velocity vector for each candidate location $x$ and time $t$.`,
        'A trajectory records positions. A velocity records how position is changing at that instant. The field can assign different velocities at different locations or times.'
      ]},
      {slide:9,end:10,title:'Connect the local derivative to the flow map',explain:[
        m`The [[9:ODE]] says the current derivative is $u_t(X_t)$ and fixes the initial position. If the field is regular enough to give unique solutions, fixing the start fixes the whole trajectory. The field can be curved or time-dependent even though one constant arrow makes a straight line.`,
        m`The [[10:flow map]] $\psi_t(x_0)$ returns where that start reaches time $t$. The initial map is the identity because no time has passed. A learned network typically outputs the velocity, while repeatedly applying a numerical solver produces the approximate map.`
      ],formulas:['ode','flowMap'],check:['What does the network predict in the lecture’s flow model, a position or a velocity?','It predicts the velocity at the current location and time. The ODE solver builds the positions.']},
      {slide:11,end:13,title:'Integrate a learned flow with explicit Euler',explain:[
        m`The [[11:Euler rule]] multiplies the current velocity by a small time step $h$ to get a displacement. Add it to $X_t$ and repeat at the updated state. Euler is exact for a constant velocity, while changing velocities generally introduce approximation error.`,
        m`The [[12:flow model]] replaces the field by $u_t^\theta$, learned from data. Generation draws $X_0$ from $p_{\mathrm{init}}$ and integrates. The desired law of $X_1$ is $p_{\mathrm{data}}$.`,
        m`The [[13:algorithm]] illustrates this loop. To reach $t=1$ with $h=1/n$, use the slide 11 time grid $0,h,\ldots,1-h$, which has $n$ updates. Reading the printed loop literally as $n-1$ updates would stop at $1-h$.`
      ],formulas:['euler'],figure:{page:13,box:[6,8,84,72],caption:'Follow the algorithm from its starting noise draw to the repeated update using the current velocity.'},
      check:['Why re-evaluate the velocity after each step?','The state and time have changed, and the field can assign a different velocity there.']}
    ]
  },
  {
    title:'Add Brownian noise with Euler–Maruyama',
    context:'Start two trajectories at the same location. They coincide under the same deterministic ODE. In a stochastic model, independent Gaussian increments can separate the paths even with the same initial point.',
    summary:'Brownian increments have variance equal to elapsed time in each coordinate. An SDE adds a drift displacement of order h and noise with scale proportional to the square root of h.',
    recall:'A smaller step reduces both terms. Noise standard deviation shrinks by the square root of the step ratio.',
    steps:[
      {slide:14,end:16,title:'Distinguish randomness in starts from randomness along paths',explain:[
        'The [[14:diffusion divider]] shifts to stochastic dynamics. The [[15:SDE comparison]] adds continuing noise to deterministic drift. A stochastic process is a collection of random variables indexed by time. The [[16:random trajectory]] is one draw from this process.',
        'An ODE with a randomly drawn initial point already gives a distribution of trajectories. Its later path is fixed once you fix the start and the velocity field. An SDE also depends on the noise drawn after the start.'
      ]},
      {slide:17,end:18,title:'Simulate Brownian increments on the time grid',explain:[
        m`In [[17:Brownian motion]], $W_0=0$ and the sample paths are continuous. Increments on disjoint intervals are independent and centered Gaussian. The covariance of an increment is elapsed time times the identity matrix, so it is $(t-s)I_D$ in $D$ dimensions.`,
        'Brownian motion is a particular Gaussian process. An ordinary differential equation only specifies its velocity field and needs no Gaussian process. The distinction here is whether the path receives Brownian noise.',
        m`To reproduce the [[18:paths]], draw fresh unit Gaussian noise at each step and multiply it by $\sqrt h$, the increment’s standard deviation. Multiplying by $h$ would give variance $h^2$ instead of $h$.`
      ],formulas:['brownian'],figure:{page:18,box:[52,19,36,71],caption:'The curves start together and spread as independent Brownian increments accumulate.'}},
      {slide:19,end:21,title:'Add drift, diffusion, and the correct step size',explain:[
        m`The [[19:finite-step decomposition]] separates drift, a random increment, and approximation error. Over a step of length $h$, the increment is $W_{t+h}-W_t$. In the [[20:SDE notation]], $u_t$ is the drift and $\sigma_t$ is the nonnegative diffusion coefficient.`,
        m`The [[21:Euler–Maruyama rule]] evaluates both coefficients at the current time, then adds $h u_t(X_t)$ and $\sigma_t\sqrt h\,\epsilon_t$. A fresh $\epsilon_t$ has mean zero and identity covariance. Therefore the added noise has covariance $\sigma_t^2 h I_D$. At $\sigma_t=0$ the update reduces to Euler for the ODE.`
      ],formulas:['sde','maruyama','incrementStats'],lab:'dynamics',
      check:['What happens to the noise standard deviation when h is divided by four with σ held fixed?','It is divided by two, because the noise uses the square root of the step size.']},
      {slide:22,end:23,title:'Run the learned SDE from noise to data',explain:[
        m`In the [[22:diffusion sampling algorithm]], draw the initial point from $p_{\mathrm{init}}$. Each step also draws new noise before advancing the state. As with Euler, use $n$ updates to cover the interval from $0$ to $1$ when $h=1/n$.`,
        'The [[23:diffusion model]] uses a learned drift. Its goal is for the endpoint distribution to resemble the data. The next lessons choose a path that provides training targets for the local field.'
      ],figure:{page:22,box:[2,10,95,68],caption:'Look for two sources of randomness. The first draw sets the starting point, while a fresh Gaussian draw appears inside the update loop.'}}
    ]
  },
  {
    title:'Build a Gaussian path and its target velocity',
    context:'A clean digit is easy to identify but its desired velocity at a noisy location is unknown. A conditional path lets you construct noisy snapshots of each training digit and compute the velocity of that particular path.',
    summary:'Condition on a clean z, combine it with a fixed Gaussian draw using α and β, and differentiate the schedule. The marginal field is a posterior-weighted average of conditional fields.',
    recall:'The conditional path ends at its chosen z. The marginal path averages over z drawn from the dataset.',
    steps:[
      {slide:24,end:26,title:'Choose a path before choosing a regression target',explain:[
        m`The [[24:training divider]] leads to learning a field from examples of $(t,x)$ and a target vector. The [[25:squared error]] compares the network’s predicted velocity to a training target. A probability path supplies intermediate states at which to learn such targets.`,
        'The [[26:noisy-digit sequence]] shows what intermediate samples might look like. A path specifies a distribution at every time even when you train by drawing a single time at random.'
      ]},
      {slide:27,end:27,title:'Construct a conditional Gaussian sample and then average over data',explain:[
        m`The [[27:Gaussian path]] uses $\alpha_t$ for the clean signal scale and $\beta_t$ for the noise standard deviation. The covariance is $\beta_t^2 I_D$. Conditional on a fixed $z$, the state is sampled by drawing a standard Gaussian $\epsilon$ and computing $\alpha_t z+\beta_t\epsilon$.`,
        m`At the noise endpoint $\alpha_0=0,\beta_0=1$, every conditional starts from the same Gaussian. At the clean endpoint $\alpha_1=1,\beta_1=0$, it becomes a point mass $\delta_z$ concentrated at its chosen example. Draw $z$ from $p_{\mathrm{data}}$ as well to sample the marginal $p_t$, the distribution with the conditioning example averaged out.`
      ],formulas:['gaussianPath','pathSample','pathMixture'],check:['Why does the marginal clean endpoint recover the data distribution?','Each conditional path returns its own z, and those endpoints are averaged with z drawn from the data distribution.']},
      {slide:28,end:28,title:'Weight conditional directions by which examples could explain x',explain:[
        m`In the [[28:marginalization formula]], the relevant question is which clean examples could have led to the particular location $x$ at the particular time $t$. Bayes’ rule gives $p_t(z\mid x)$ by multiplying the conditional density at $x$ by the data prior and normalizing by $p_t(x)$.`,
        'The marginal velocity is the average conditional velocity using these posterior weights. An unweighted mean would ignore which paths are likely at the observed location. Computing the exact weights for all possible clean examples can be intractable.'
      ],formulas:['marginalVelocity']},
      {slide:29,end:29,title:'Differentiate the sample and eliminate the noise draw',explain:[
        m`To derive the [[29:conditional velocity]], hold $z$ and the original Gaussian draw $\epsilon$ fixed throughout the trajectory. Differentiating the schedule yields $\dot\alpha_t z+\dot\beta_t\epsilon$. A dot denotes a time derivative. This target is simple to compute during training because you constructed the sample.`,
        m`If you are given $x$ and $z$ instead of the saved $\epsilon$, solve the sample equation for $\epsilon$ and substitute it. This produces the path’s conditional field at the current point for $\beta_t>0$. At the clean endpoint the ratio form can be singular, even when the sampled velocity has a finite limit.`
      ],formulas:['pathDerivative','pathField'],
      check:['Why keep the same noise draw when differentiating a conditional path?','The trajectory was defined using one fixed draw. Its time dependence comes from the schedule coefficients.']}
    ]
  },
  {
    title:'Train with conditional flow matching',
    context:'At one intermediate point, several clean examples can imply different target velocities. A network that sees only the intermediate point and time can learn their average by training against individually computed targets.',
    summary:'Conditional flow matching replaces an intractable marginal target with tractable conditional targets. The expected losses differ by target variation independent of the model.',
    recall:'With the linear schedule, the sample is a weighted average of z and ε, while its conditional velocity is z minus ε.',
    steps:[
      {slide:30,end:30,title:'Explain why conditional regression learns the marginal velocity',explain:[
        m`The [[30:flow matching loss]] defines an ideal squared error against the marginal field. To train instead, draw a clean example $z$, then draw $x$ from its conditional path. The network receives $t$ and $x$. The clean $z$ is used to calculate the target, and is not an extra input in this unconditional model.`,
        'The identity comes from decomposing the error into an error to the conditional mean plus the zero-mean target deviation around that mean. After averaging over targets at fixed time and state, the cross term is zero. Conditional loss equals ideal loss plus a nonnegative target-variation term independent of parameters. The slide writes the same equality the other way around with an unspecified constant.'
      ],formulas:['fmLoss','cfmIdentity'],check:['What stays the same when switching from the ideal loss to the conditional loss?','The optimizing model parameters and expected gradient stay the same because the loss difference is independent of those parameters.']},
      {slide:31,end:33,title:'Compute a training pair with the straight conditional path',explain:[
        m`The [[31:training loss]] samples $z$, time $t$, and standard noise $\epsilon$, builds $x_t$, and compares the prediction with the velocity computed from the same draws. Averaging squared residuals across training examples gives the objective.`,
        m`In the [[32:conditional optimal transport path]], $\alpha_t=t$ and $\beta_t=1-t$. This traces a straight line from $\epsilon$ to $z$ at constant conditional velocity $z-\epsilon$. The marginal field at a point may still change with time because different paths pass nearby.`,
        'The [[33:training algorithm]] uses noisy snapshots and exact conditional velocities without solving a trajectory during this training step. At generation time, a solver follows the learned marginal field.'
      ],formulas:['cfm','straight'],lab:'conditional',
      figure:{page:33,box:[3,18,94,59],caption:'Follow the order of draws, then compare the line that builds the noisy input with the line that constructs the velocity target.'},
      check:['Which is the target on the linear path, the interpolated position or z minus ε?','The target is z minus ε. The interpolated position and time are the network inputs.']}
    ]
  },
  {
    title:'Keep the same marginals with a score-corrected SDE',
    context:'Can two models trace different paths and still have the same distribution at every time? Adding Brownian noise tends to spread probability. A carefully chosen score drift can cancel that spreading at the density level.',
    summary:'The score is the spatial gradient of log density. Adding σ²/2 times the marginal score along with Brownian noise preserves the desired one-time marginals under the lecture’s assumptions.',
    recall:'Use the marginal score in the generation drift. A conditional Gaussian score is available as a training target.',
    steps:[
      {slide:34,end:34,title:'Balance the spreading of Brownian noise with score drift',explain:[
        m`A score $s_t(x)=\nabla_x\log p_t(x)$ points toward increasing log density. The [[34:SDE extension]] adds both diffusion noise and the drift $(\sigma_t^2/2)s_t$. For a Gaussian conditioned on a given $z$, differentiating its negative squared deviation gives the conditional score shown on the slide.`,
        'For the exact marginal score and regular densities, the extra drift cancels the extra density spreading in the Fokker–Planck equation. That equation tracks density over time. The cancellation uses the identity that density times its log gradient equals its gradient. The resulting diffusion shares the ODE’s one-time marginals, while individual trajectories differ.',
        'A learned network and a finite step solver can introduce errors. The theorem explains the intended continuous-time model.'
      ],formulas:['gaussianScore','sdeExtension','cancelDiffusion'],
      check:['Does matching the marginals mean the SDE follows the same trajectories as the ODE?','No. It means their sample distributions agree at each time. Brownian noise can change individual trajectories.']},
      {slide:35,end:35,title:'Read Langevin dynamics as the fixed-density special case',explain:[
        m`The [[35:Langevin slide]] keeps $p_t=p$ fixed in time and can take the transport field to be zero. The score drifts toward higher-density regions and noise spreads the process. Under the conditions of the dynamics, the target density is stationary if started there.`,
        'This is the idea behind Langevin Monte Carlo. With a finite Euler–Maruyama step, even the exact score does not guarantee exact stationary samples.'
      ],formulas:['langevin']}
    ]
  },
  {
    title:'Convert among scores, noise, and velocity',
    context:'A noisy image can be described by the noise that produced it, by a direction toward greater log density, or by the velocity along a path. These quantities are related when the path is Gaussian, and the loss units still matter.',
    summary:'Conditional score regression trains against −ε/β. Rewriting in noise units exposes a time-dependent weight. Gaussian schedules also relate marginal velocity and score.',
    recall:'Score, noise and velocity conversions depend on the schedule. Dropping 1/β² changes the relative weighting of times.',
    steps:[
      {slide:36,end:36,title:'Rewrite conditional score matching in noise units',explain:[
        m`The [[36:conditional score loss]] uses the score of $p_t(x\mid z)$ as a target. With $x_t=\alpha_t z+\beta_t\epsilon$, the residual from the conditional mean is $\beta_t\epsilon$, so the target is $-\epsilon/\beta_t$. At a fixed state and time, the average of these conditional scores is the marginal score.`,
        'As in conditional velocity regression, the parameter-independent variation around the conditional mean explains why an expected loss against conditional targets can train the marginal predictor. Multiplying the score residual by the noise scale rewrites its units, and compensating with the inverse square preserves the objective.'
      ],formulas:['csm','scoreWeight']},
      {slide:37,end:39,title:'Separate the exact reparameterization from a changed training weight',explain:[
        'The [[37:combined loss]] proposes training both velocity and score targets, possibly through one network with two outputs. The next slide describes a noise predictor as another parameterization of the score.',
        m`The [[38:DDPM-style loss]] defines $\epsilon_t^\theta=-\beta_t s_t^\theta$. Removing the factor $1/\beta_t^2$ removes the high weight on very small noise scales. This leaves a different time weighting, rather than an additive constant. Both forms can share the same pointwise optimum when the model can fit every time separately.`,
        'The [[39:algorithm]] samples one clean example, time, and Gaussian noise. It computes a corrupted state and either compares predicted score to the conditional score target or compares predicted noise to the drawn noise.'
      ],formulas:['dmLoss','noisePrediction','noiseMse'],
      check:['Does dropping the inverse-square factor merely change the numerical value by a constant?','No. It changes the relative weight of examples from different times. The exact reparameterization keeps that factor.']},
      {slide:40,end:40,title:'Use the schedule to convert velocity to score',explain:[
        m`The [[40:velocity–score relation]] is schedule-dependent. At a fixed $x,t$, take conditional averages of the sample and velocity equations, and eliminate the mean clean example by multiplying the velocity by $\alpha_t$ and subtracting $\dot\alpha_t x$.`,
        m`Replace the average noise by $-\beta_t s_t(x)$. This gives the denominator in the displayed conversion. The relation uses marginal velocity and score for the same Gaussian path, and the conversion requires a nonzero denominator. It explains how a single learned predictor can be converted where those conditions hold.`
      ],formulas:['eliminate','velocityScore'],check:['What information beyond the velocity and state is needed to recover the score?','The schedule values and their derivatives at the current time, with a nonzero denominator.']}
    ]
  },
  {
    title:'Read the original DDPM training and sampling algorithms',
    context:'The DDPM paper uses the opposite time labels from the course’s noise-to-data flow. The clean example is now x₀. Forward corruption increases the integer index, and sampling traverses that index in reverse.',
    summary:'DDPM trains a noise predictor on directly corrupted clean samples. Its original sampler iterates from xT to x₀ with new noise at intermediate updates.',
    recall:'In the original notation, βₜ is the per-step variance, αₜ = 1 − βₜ, and ᾱₜ is the product of the α values.',
    steps:[
      {slide:41,end:42,title:'Map the continuous-path notation to the DDPM schedule',explain:[
        m`The [[41:DDPM paper divider]] introduces discrete indices $1,\ldots,T$. In its forward corruption process $x_0$ is clean and $x_T$ is highly noised. The paper’s $\beta_t$ is a per-step variance, distinct from the noise standard deviation called $\beta_t$ earlier in the lecture.`,
        m`The [[42:training algorithm]] defines $\alpha_t=1-\beta_t$ and multiplies the $\alpha$ values through time to get $\bar\alpha_t$. One can draw the corrupted sample at the chosen time directly. Its clean coefficient is $\sqrt{\bar\alpha_t}$, and its noise coefficient is $\sqrt{1-\bar\alpha_t}$. To orient yourself on paper, mark “clean” at both endpoints first. The earlier path reaches clean data at continuous time 1. DDPM names the clean sample $x_0$ and counts upward during corruption. Its reverse sampler heads toward that same clean endpoint by counting down.`,
        'Draw a clean sample, the integer time, and Gaussian noise. Build the noisy sample and regress the noise predictor against that same Gaussian draw.'
      ],formulas:['ddpmSchedule','ddpmCorruption'],figure:{page:42,box:[20,18,64,66],caption:'Find the sampled integer timestep, the Gaussian draw, and the square-root coefficients in the training update.'}},
      {slide:43,end:43,title:'Trace the reverse DDPM update',explain:[
        m`The [[43:sampling algorithm]] begins from $x_T$ drawn as standard Gaussian. At each step it uses the noise prediction to form a denoised mean and adds a scheduled Gaussian perturbation. The paper calls this perturbation draw $z$ here. In this lesson that $z$ is fresh sampler noise, not the clean target called $z$ earlier.`,
        m`The algorithm sets the perturbation draw to zero at $t=1$. Intermediate stochastic draws allow different samples to result from the same initial noise if those draws change. Read the algorithm with your finger over the last $+\sigma_t z$ term. Everything left gives the mean of this reverse step for the current $x_t$. Uncover the last term to see what can vary between two runs from that same state. The training draw $\epsilon$ is known because you created the noisy input. During generation only the state and time are available to the predictor.`
      ],formulas:['ddpmReverse'],figure:{page:43,box:[21,22,59,61],caption:'Trace the index from T down to 1. The third line draws fresh noise only before the final update.'},
      check:['Where does the original DDPM sampler start, and when is its Gaussian perturbation set to zero?','It starts at the noisy xT. The extra perturbation draw is zero at t=1, the update that produces x₀.']}
    ]
  },
  {
    title:'Compare stochastic DDPM with deterministic DDIM',
    context:'Fix the starting noise and model weights. Would a second run reproduce the result? The answer depends on whether the sampling update introduces new randomness. DDIM’s deterministic setting transports each sample without another random draw.',
    summary:'The deterministic DDIM setting applies a fixed update after the initial draw. The deck also presents a specific additive-noise tutorial rule, which is an illustration of deterministic transport.',
    recall:'A deterministic sampler maps a fixed start to a fixed output for the same schedule. That alone does not establish a one-to-one map.',
    steps:[
      {slide:44,end:45,title:'Name the deterministic setting',explain:[
        'The [[44:DDIM divider]] introduces a different way to sample with a diffusion-trained predictor. The [[45:comparison]] calls DDPM stochastic and DDIM deterministic. The original DDIM family also includes stochastic settings. Here the deterministic case means zero added noise during reverse updates.',
        'Both methods can start from random terminal noise. Determinism describes what happens after that draw is fixed.'
      ]},
      {slide:46,end:47,title:'Read the lecture’s DDIM-like displacement and the general update',explain:[
        m`The [[46:tutorial sampler]] uses additive Brownian corruption with standard deviation proportional to $\sqrt t$, where $t=1$ is noisy and $t=0$ is clean. Its $\lambda$ comes from the ratio of standard deviations at two adjacent times. In the referenced Nakkiran et al. tutorial, the predictor $f_\theta(x_t,t)$ estimates the previous state’s conditional mean. We write $f_\theta$ in the update as on slide 47. This predictor has different units from the DDPM noise prediction $\epsilon_\theta$ printed on slide 46.`,
        m`The [[47:velocity-field view]] writes the same backward-step displacement as $\Delta t$ times a vector $v_t(x_t)$. Here $\Delta t$ is positive, even though the sampler index decreases. This is a reverse-step direction convention.`,
        'As a supplement, in the original DDIM schedule with a noise predictor, estimate the clean sample from the current state and its predicted noise. Reuse that noise direction at the next, cleaner schedule value without an independent random term.'
      ],formulas:['tutorialDdim','ddimVelocity','ddimClean','ddimStep'],figure:{page:47,box:[5,24,86,61],caption:'Connect the algebraic displacement to the vector-field picture. The velocity summarizes the change taken during one backward time step.'},
      check:['Which predictor goes into the additive-noise tutorial’s interpolation term?','The predictor of the previous-state conditional mean. A raw predicted noise vector means something different.']},
      {slide:48,end:50,title:'Separate path randomness from marginal distributions',explain:[
        'The [[48:comparison]] contrasts random reverse draws with a deterministic map of the current state. DDPM transitions are conditional on the current sample, so stochasticity alone does not imply independence from the initial noise. DDIM at a fixed setting produces the same endpoint for the same start, which does not by itself prove injectivity.',
        'The [[49:discrete-to-continuous map]] places the samplers alongside their continuous counterparts. Read across to compare stochastic with deterministic dynamics, and down to compare discrete steps with continuous-time descriptions. Equivalent ideal marginals can arise from different trajectory laws.',
        'The [[50:additional readings]] include elementary derivations of the samplers and a flow-matching guide. Further learning links the lecture’s sampler formula to its tutorial and the noise-prediction update to the original DDIM paper.'
      ],figure:{page:49,box:[20,22,65,71],caption:'Read the columns for stochastic versus deterministic and the rows for discrete versus continuous descriptions.'},
      check:['If two deterministic runs start at the same noise and use the same solver, what should agree?','The sequence of updates and the final sample should agree. Different starting noise can still give different results.']}
    ]
  },
  {
    title:'Model robot actions as a conditional distribution',
    context:'A robot can often complete the same task with several distinct motions. For an observation of the scene, a policy can generate a coordinated action sequence by refining noise under that observation.',
    summary:'Diffusion Policy represents a distribution of action sequences conditioned on observations. An action-space denoiser supports several plausible outcomes.',
    recall:'The sequence is generated in action space. Cameras and robot-state measurements provide conditions.',
    steps:[
      {slide:51,end:54,title:'Compare explicit, energy-based, and diffusion policies',explain:[
        m`The [[51:robotics divider]] introduces an application of diffusion to behavior cloning, learning from demonstrated actions. The [[52:policy definition]] uses $\pi(a_t\mid s_t)$ for action given state. The policy in the diagrams instead uses observation histories as the practical condition.`,
        'The [[53:policy diagram]] and [[54:three approaches]] contrast explicit policies that output an action or parameters of an action distribution, implicit policies that search an energy landscape, and diffusion policies that iteratively refine noisy action candidates. An energy landscape gives candidate actions a cost. A low-energy region can represent a plausible action.',
        'Some explicit distributions already support several modes. A single squared-error regression is particularly likely to predict an average of incompatible alternatives.'
      ],formulas:['policy'],figure:{page:53,box:[9,36,85,40],caption:'Compare the direct action prediction, the energy surface, and the vector field used to refine action samples.'}},
      {slide:55,end:57,title:'Connect action diversity and temporal structure to the objective',explain:[
        'The [[55:advantages]] and [[56:comparison table]] emphasize multiple plausible actions, high-dimensional sequences, supervised noise targets, and coordination over time. Denoising regression avoids the particular need to sample negative actions for the energy-based baseline. These are design advantages rather than guarantees for all tasks.',
        m`The [[57:Langevin reminder]] writes an energy $U$ for a target density proportional to $e^{-U}$. The score is then $-\nabla U$. One Langevin step combines motion down that energy gradient with Gaussian noise. This helps explain stochastic action refinement, while a full reverse diffusion also depends on its schedule.`
      ],formulas:['energyUpdate']},
      {slide:58,end:59,title:'Trace the observation and action streams through the policy',explain:[
        'In the [[58:main idea]], random actions enter the denoising process and observations guide it. The output contains several future action vectors. The [[59:policy overview]] compares convolutional and transformer implementations and shows actions and observations spanning their own horizons.',
        'A controller can draw a new candidate sequence at the next decision. The training objective teaches the sequences to resemble demonstrated behavior under the corresponding observations.'
      ],figure:{page:58,box:[4,14,91,81],caption:'Follow the noise and observation sequence into the model. The output is an action sequence.'},
      check:['What gets denoised in Diffusion Policy, and what conditions the denoiser?','An action sequence is denoised. Observations, such as images and robot state, are the condition.']}
    ]
  },
  {
    title:'Denoise actions while holding observations fixed',
    context:'At one decision time, a camera frame and robot state can guide every refinement step. Keep that physical time separate from the index of the denoising steps used to construct the next chunk of actions.',
    summary:'Train on a noisy demonstration chunk and regress its noise conditioned on observations. Inference keeps the observation condition while refining a noisy action chunk.',
    recall:'In Aₜᵏ, t labels the robot time and k labels the diffusion iteration. Updating k does not advance the robot.',
    steps:[
      {slide:60,end:62,title:'Assign distinct roles to physical time and diffusion time',explain:[
        m`The [[60:forward and reverse processes]] corrupt action sequences during training and learn to undo corruption. The [[61:visual conditioning]] keeps the observations as a fixed input while denoising. Visual features can be computed once and used by multiple denoising steps.`,
        m`In the [[62:timeline]], $O_t$ contains recent observations, while $A_t$ is a sequence of future actions. The subscript $t$ indexes physical control time. We use a superscript $k$ to track the noise level within this one planning call.`
      ],figure:{page:62,box:[54,37,38,51],caption:'Compare the observation window, the predicted sequence, and the shorter executed chunk on the moving control timeline.'}},
      {slide:63,end:63,title:'Read the action training target and inference update',explain:[
        m`In the [[63:action loss]], a demonstrated clean chunk $A_t^0$ is corrupted to produce $A_t^k$. The expression $A_t^0+\epsilon^k$ is shorthand for the corruption, which can include scheduler scaling. The network sees $O_t$, the noisy actions, and $k$, and learns to predict the sampled noise.`,
        m`During inference, start with an action chunk drawn from noise. The reverse update removes a scheduled amount of the predicted noise and may add a stochastic term. Each denoising step decreases diffusion index $k$ while reusing $O_t$. The coefficients in the slide are generic scheduler coefficients.`
      ],formulas:['actionLoss','actionReverse'],
      check:['Which variable changes during denoising while the robot stays at the same decision time?','The diffusion index k changes. The physical time t and observation condition stay fixed for that planning call.']},
      {slide:64,end:65,title:'Follow the visual, temporal, and denoising components',explain:[
        'The [[64:architectures slide]] contrasts convolution on a time series with a time-series transformer. A convolution mixes nearby steps using local filters. A transformer uses attention to relate steps across the sequence. Their cost and performance depend on the task and training setup.',
        'The [[65:component table]] traces the visual encoder, action encoder, and time embedding into the sequence model. The denoising head predicts what noise to remove, using information about observations, the current action estimate, and the noise level.'
      ],check:['Within one planning call, which computation can you reuse when the camera observation stays fixed, and which must you repeat after the action estimate changes?','Compute the visual features once. Run the action denoiser again because it reads the updated action estimate and the new noise index as well as those visual features.']}
    ]
  },
  {
    title:'Execute a prefix and replan from fresh observations',
    context:'A predicted sequence gives the robot a coherent near-term plan. The world can change before the final action. Receding-horizon control executes a prefix and replans using a newer observation.',
    summary:'Observe, plan a multi-step action sequence, execute a prefix, and repeat. Sampling a sequence can preserve one coherent approach across its steps.',
    recall:'Prediction horizon and execution horizon can differ. A controller can execute several actions before observing and replanning.',
    steps:[
      {slide:66,end:68,title:'Separate predicting a horizon from executing it',explain:[
        'The [[66:contributions recap]] combines sequence prediction, visual conditioning, and a choice of sequence models. In the [[67:receding-horizon loop]], the controller observes, denoises a plan, executes a prefix, then replans. The slide illustrates a one-action prefix. The original paper also executes chunks shorter than the prediction horizon.',
        'The [[68:benefits]] follow from the two horizons. Planning more than one action allows coordination across steps. Executing only a prefix lets a new observation update the rest. This can improve responsiveness to disturbances, with replanning compute and feedback timing as tradeoffs.'
      ],formulas:['horizons'],
      check:['What happens to the unexecuted plan after the next observation?','A new planning call uses the new observation. The old unexecuted suffix need not be carried out.']},
      {slide:69,end:70,title:'Sample a coherent mode when several actions are valid',explain:[
        'The [[69:alternative actions]] include passing an obstacle on either side or grasping with different orientations. A mode is a region of plausible actions. With two equally likely routes, a point prediction trained by squared error can aim in between them, which may be invalid.',
        'The [[70:solution]] samples sequences that can stay consistent with one choice, for example a whole left-side route. A learned policy can still omit some demonstrated modes, or switch across replanning calls if the new observation or draw changes the chosen plan.'
      ],check:['Why can the average of two valid routes be an invalid action?','Their midpoint can pass through the obstacle even though both individual routes go around it.']}
    ]
  },
  {
    title:'Interpret diffusion-policy results and demonstrations',
    context:'A table can show better performance on a benchmark and still leave questions about other tasks or perturbations. Compare results within the same setup, and distinguish a percentage-point change from a relative improvement.',
    summary:'The lecture reports simulated and physical robot results, including Push-T, mug flipping, and sauce pouring. The metrics and comparisons have distinct protocols.',
    recall:'Success rate measures whether a task met its criterion. IoU measures overlap. Relative improvement divides the score gain by its baseline.',
    steps:[
      {slide:71,end:73,title:'Read the benchmark and choose the right comparison',explain:[
        'The [[71:headline result]] comes from comparisons across benchmark tasks. The original paper computes a relative improvement per comparison against a baseline, then averages those improvements. This calculation is separate from the score difference between any two rows in the [[73:slide summary]].',
        'The [[72:benchmark list]] groups tasks and prior evaluation suites. In the original paper, Robomimic includes Lift, Can, Square, Tool Hang, and Transport. Push-T is its own benchmark setup. Block Pushing and Franka Kitchen test different behaviors.',
        'As a comparison exercise, the slide summary’s 94.7% and 47.8% differ by 46.9 percentage points. This percentage-point difference is distinct from the paper’s relative benchmark statistic, even though the printed numbers coincide.'
      ],formulas:['comparison'],check:['Which quantity divides the gain by the initial score?','Relative improvement. A percentage-point difference subtracts the two displayed percentages directly.']},
      {slide:74,end:76,title:'Distinguish the physical Push-T task from its metrics',explain:[
        'The [[74:real-world setup]] asks a robot to push a T-shaped block into a target pose and move its end effector to an end zone. The [[75:simulation and hardware comparison]] separates the target visualization from what the physical camera observes.',
        'The [[76:Push-T table]] reports success rate and intersection over union (IoU). IoU divides the overlapping area of the current and target footprints by the area covered by either. Compare methods within the same setup. IoU gives partial overlap information even when the full success criterion is unmet.'
      ],formulas:['iou'],figure:{page:76,box:[12,29,75,56],caption:'Read the two metrics separately. Success counts completed trials, while IoU quantifies the alignment of the two footprints.'}},
      {slide:77,end:80,title:'Read the tasks as demonstrations under specific conditions',explain:[
        'The [[77:robustness slide]] shows a Push-T setup with a displaced block. Reobserving the scene gives a controller a chance to adjust the plan. The [[78:mug flipping task]] adds grasp and orientation constraints. The [[79:sauce pouring and spreading task]] requires coordinated motions while the material changes shape.',
        'These examples illustrate different reasons to plan action sequences. To compare robustness, use the reported conditions, repeated trials, and corresponding baseline. At the [[80:closing slide]], trace the whole system once from visual observation to a denoised sequence to the executed prefix.'
      ]}
    ]
  }
];

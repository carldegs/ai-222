const m = String.raw;

const eq = (slide,title,tex,purpose,read,symbols,example,insight) =>
  ({slide,formula:[title,tex,'Source slide ' + slide + '.'],context:{purpose,read,symbols,example,insight}});

const t = [m`$t$`,'Continuous sampling time from noise at zero to data at one unless noted.'];
const h = [m`$h$`,'Positive time step, equal to one over the number of equal steps.'];
const x = [m`$X_t,x$`,'Random state at time t and a particular value of that state.'];
const u = [m`$u_t(x)$`,'Velocity or drift evaluated at the current time and location.'];
const z = [m`$z$`,'Clean data example used to condition a path.'];
const eps = [m`$\epsilon$`,'Standard Gaussian draw. A path derivative holds this particular draw fixed.'];
const schedule = [m`$\alpha_t,\beta_t$`,'Signal coefficient and noise standard deviation in the noise-to-data schedule.'];
const dot = [m`$\dot\alpha_t,\dot\beta_t$`,'Time derivatives of the two schedule coefficients.'];
const sigma = [m`$\sigma_t$`,'Diffusion coefficient multiplying Brownian noise.'];
const unit = [m`$I_D$`,'Identity covariance in D dimensions.'];
const score = [m`$s_t(x)$`,'Marginal score, the spatial gradient of log density.'];
const prob = [m`$p_t(x\mid z),p_t(x)$`,'Conditional and marginal densities along the path.'];
const mean = [m`$\mathbb E[\cdot]$`,'Average over the stated draws.'];
const weights = [m`$\theta$`,'Learned network parameters.'];

export const diffusionEquations = {
  ode:eq(9,'ODE and initial state',m`\frac{dX_t}{dt}=u_t(X_t),\qquad X_0=x_0`,
    'Specify the direction of a deterministic trajectory and its starting point.',
    'Evaluate the field at the current state to get its instantaneous rate of change.',
    [x,u,t,[m`$x_0$`,'Fixed initial state for this trajectory.']],
    m`With $u_t(x)=2$ and $x_0=1$, the exact trajectory is $X_t=1+2t$.`,
    'A velocity is a local derivative. Computing a position at a later time requires following the field.'),
  flowMap:eq(10,'Flow map from an initial condition',m`X_t=\psi_t(X_0),\qquad
    \frac{d\psi_t(x_0)}{dt}=u_t(\psi_t(x_0)),\qquad \psi_0(x_0)=x_0`,
    'Name the map that takes a starting point to its position at a given time.',
    'Evolve the initial point along the ODE until the requested time.',
    [x,u,t,[m`$\psi_t$`,'Flow map induced by integrating the velocity.']],
    m`For constant velocity $2$, $\psi_{1/2}(1)=1+2(1/2)=2$.`,
    'A field provides the velocity while the flow map provides the integrated result.'),
  euler:eq(11,'Explicit Euler step',m`X_{t+h}\approx X_t+h\,u_t(X_t),\qquad h=1/n`,
    'Approximate one step of an ODE on an equal time grid.',
    'Use the current velocity for the whole step. Multiply by elapsed time and add to the current state.',
    [x,u,h,[m`$n$`,'Number of updates over the interval from zero to one.']],
    m`With $X_t=2$, velocity $4$, and $h=1/4$, the next iterate is $2+(1/4)4=3$.`,
    'After updating, evaluate the field again at the new state and time.'),
  brownian:eq(18,'Brownian increment scales with square root of time',m`\begin{aligned}
    W_{t+h}-W_t&\sim\mathcal N(0,h I_D)\\
    W_{t+h}&=W_t+\sqrt h\,\epsilon_t,\quad \epsilon_t\sim\mathcal N(0,I_D)
    \end{aligned}`,
    'Draw an increment of Brownian motion on the time grid.',
    'Draw a fresh standard Gaussian and multiply by the square root of the elapsed time.',
    [[m`$W_t$`,'Brownian motion at time t.'],h,[m`$\epsilon_t$`,'Fresh independent standard Gaussian for this interval.'],unit],
    m`For $h=1/4$, the increment has standard deviation $1/2$ and variance $1/4$.`,
    'Each disjoint interval has an independent draw.'),
  sde:eq(20,'SDE drift and diffusion',m`dX_t=u_t(X_t)\,dt+\sigma_t\,dW_t,\qquad X_0=x_0`,
    'Describe a trajectory with both systematic motion and continuing noise.',
    'The drift multiplies elapsed time and the diffusion coefficient multiplies the Brownian increment.',
    [x,u,sigma,[m`$dW_t$`,'Brownian increment in continuous-time notation.']],
    m`With $\sigma_t=0$ and drift $2$, a trajectory starting at $1$ follows $1+2t$.`,
    'A nonzero diffusion term introduces randomness after the initial draw.'),
  maruyama:eq(21,'Euler–Maruyama update',m`X_{t+h}\approx X_t+h\,u_t(X_t)+\sigma_t\sqrt h\,\epsilon_t`,
    'Simulate one step of an SDE with the current drift and diffusion coefficient.',
    'Add the Euler displacement, then add a Gaussian draw scaled by the diffusion coefficient and square root of time.',
    [x,u,h,sigma,[m`$\epsilon_t$`,'Fresh standard Gaussian draw for this step.']],
    m`If $X_t=1$, $h=1/4$, $u_t=2$, $\sigma_t=2$, and $\epsilon_t=-1$, the next iterate is $1+1/2-1=1/2$.`,
    'When the diffusion coefficient vanishes, this is the Euler update.'),
  incrementStats:eq(21,'Conditional mean and covariance of the simulated increment',m`\begin{aligned}
    \mathbb E[\Delta X_t\mid X_t]&=h\,u_t(X_t)\\
    \operatorname{Cov}(\Delta X_t\mid X_t)&=\sigma_t^2 h I_D
    \end{aligned}`,
    'Identify the center and spread of one Euler–Maruyama update for a fixed current point.',
    'The centered Gaussian contributes zero mean, and its scale squared gives the covariance.',
    [[m`$\Delta X_t$`,'Simulated next state minus current state.'],x,u,h,sigma,unit],
    m`With $h=1/4$ and $\sigma_t=2$, the one-coordinate variance is $4(1/4)=1$.`,
    'These formulas describe the finite-step approximation conditional on the present state.'),
  gaussianPath:eq(27,'Conditional Gaussian probability path',m`p_t(\cdot\mid z)=\mathcal N(\alpha_t z,\beta_t^2 I_D)`,
    'Choose an intermediate distribution for a path aimed at one clean example.',
    'Center the distribution at the scaled clean example and spread it by the scheduled noise.',
    [z,schedule,unit,prob],
    m`At $z=4$, $\alpha_t=\beta_t=1/2$, the distribution has mean $2$ and variance $1/4$ in one dimension.`,
    'When the noise scale reaches zero, the conditional law is a point mass at its mean.'),
  pathSample:eq(27,'Sample a Gaussian path at a chosen time',m`x_t=\alpha_t z+\beta_t\epsilon,\qquad \epsilon\sim\mathcal N(0,I_D)`,
    'Construct the intermediate input used in velocity or score training.',
    'Scale the clean example and an independent unit Gaussian draw, then add them.',
    [x,z,eps,schedule],
    m`With $z=4$, $\epsilon=-2$, and both scales $1/2$, the sample is $2-1=1$.`,
    'Drawing z from the data distribution as well as drawing noise gives a marginal sample.'),
  pathMixture:eq(27,'Mix conditional paths into the marginal path',m`p_t(x)=\int p_t(x\mid z)\,p_{\mathrm{data}}(z)\,dz`,
    'Describe the distribution after averaging over all the possible clean examples.',
    'Weight each conditional density by how often its clean example occurs.',
    [prob,z,[m`$p_{\mathrm{data}}$`,'Distribution of clean examples. The integral becomes a sum for discrete examples.']],
    m`For two equally likely examples, conditional densities $2$ and $1$ at a point give marginal density $(2+1)/2=3/2$.`,
    'The terminal conditional is a point mass for each z. Averaging those endpoints yields the data distribution.'),
  marginalVelocity:eq(28,'Marginal velocity from posterior weights',m`\begin{aligned}
    p_t(z\mid x)&=\frac{p_t(x\mid z)p_{\mathrm{data}}(z)}{p_t(x)}\\
    u_t^{\rm target}(x)&=\mathbb E[u_t^{\rm target}(x\mid Z)\mid X_t=x]
    \end{aligned}`,
    'Combine conditional directions at one location into the marginal field.',
    'Use Bayes’ rule to weight each conditional velocity by how likely its endpoint is given the current state.',
    [prob,z,[m`$p_t(z\mid x)$`,'Posterior mixture weight for the clean example.'],[m`$u_t^{\rm target}(x\mid z)$`,'Target conditional velocity for a given endpoint.']],
    m`Posterior weights $3/4$ and $1/4$ with velocities $2$ and $-2$ give marginal velocity $1$.`,
    'Training can bypass an explicit evaluation of the posterior weights by drawing joint examples.'),
  pathDerivative:eq(29,'Differentiate a sampled path at fixed noise',m`\frac{dx_t}{dt}=\dot\alpha_t z+\dot\beta_t\epsilon`,
    'Compute the conditional velocity target from the sampled training pair.',
    'Differentiate the two schedule coefficients while holding the clean example and noise draw fixed.',
    [x,z,eps,dot],
    m`For derivatives $1,-1$ with $z=4,\epsilon=-2$, the target is $4-(-2)=6$.`,
    'The same draw is used in the noisy input and its velocity target.'),
  pathField:eq(29,'Eliminate the noise draw from the conditional velocity',m`\begin{aligned}
    \epsilon&=(x-\alpha_t z)/\beta_t\\
    u_t^{\rm target}(x\mid z)&=\dot\alpha_t z+
        \frac{\dot\beta_t}{\beta_t}(x-\alpha_t z)
    \end{aligned}`,
    'Compute the conditional velocity from a point, a clean example, and the schedule.',
    'Solve the sample equation for the noise, then substitute it into the time derivative.',
    [x,z,eps,schedule,dot],
    m`With $x=1,z=4,\alpha_t=\beta_t=1/2,\dot\alpha_t=1,\dot\beta_t=-1$, the field gives $4-2(1-2)=6$.`,
    'This form requires nonzero noise scale. During training you already know the draw and can use the derivative directly.'),
  fmLoss:eq(30,'Ideal flow matching objective',m`\mathcal L_{\rm FM}(\theta)=
    \mathbb E_{t,X_t}\bigl[\|u_t^\theta(X_t)-u_t^{\rm target}(X_t)\|^2\bigr]`,
    'Express the regression goal against the desired marginal velocity.',
    'Measure the squared length of the velocity error and average over selected times and states.',
    [x,u,mean,weights,[m`$u_t^{\rm target}$`,'Marginal target velocity.']],
    m`One scalar prediction of $3$ against a marginal target of $1$ incurs squared error $4$.`,
    'The ideal marginal target can be hard to compute for each point.'),
  cfmIdentity:eq(30,'Conditional loss equals marginal loss plus target variation',m`\begin{aligned}
    \mathbb E[\|a-B\|^2\mid t,x]
    =&\ \|a-b\|^2+\mathbb E[\|B-b\|^2\mid t,x],\\
    b=&\ \mathbb E[B\mid t,x]
    \end{aligned}`,
    'Show why training against tractable conditional targets estimates the same marginal field.',
    'Split the residual about the mean target. Averaging cancels the cross term, leaving a parameter-independent variation term.',
    [[m`$a$`,'Network prediction at fixed t and x.'],[m`$B$`,'Conditional target drawn through the choices of clean endpoint.'],[m`$b$`,'Mean target, the marginal velocity at the point.']],
    m`Equal targets $-2,2$ have mean zero and variation $4$. Prediction $1$ gives conditional loss $(9+1)/2=5$ and marginal error $1$.`,
    'The same argument applies to conditional score matching when the conditional targets average to the marginal score.'),
  cfm:eq(31,'Conditional flow matching objective',m`\mathcal L_{\rm CFM}(\theta)=
    \mathbb E_{t,z,\epsilon}\!\left[\|u_t^\theta(x_t)-(\dot\alpha_t z+\dot\beta_t\epsilon)\|^2\right]`,
    'Train by sampling a clean example, time, and noise without solving the flow.',
    'Build the noisy state, compute the conditional velocity target, and regress the network output to that target.',
    [x,z,eps,dot,weights],
    m`Prediction $2$ and conditional target $-1$ give squared error $9$.`,
    'The predictor is a function of time and noisy state. The clean data example supplies supervision through the target.'),
  straight:eq(32,'Gaussian conditional optimal-transport straight path',m`x_t=tz+(1-t)\epsilon,\qquad \frac{dx_t}{dt}=z-\epsilon`,
    'Apply the linear schedule used in the lecture’s conditional flow matching algorithm.',
    'Interpolate the two endpoints to get the input. Subtract the noise endpoint from the clean endpoint to get the conditional velocity.',
    [x,z,eps,t],
    m`From $\epsilon=-2$ to $z=2$, the state at $t=1/2$ is zero and the target velocity is $4$.`,
    'The conditional velocity is constant for one pair of endpoints. The marginal velocity can vary across locations and times.'),
  gaussianScore:eq(34,'Differentiate the Gaussian log density for a conditional score',m`\begin{aligned}
    \log p_t(x\mid z)&=C-\frac{\|x-\alpha_t z\|^2}{2\beta_t^2}\\
    \nabla_x\log p_t(x\mid z)&=-\frac{x-\alpha_t z}{\beta_t^2}
    \end{aligned}`,
    'Compute the score of the conditional Gaussian away from the degenerate endpoint.',
    'Differentiate the negative squared deviation with respect to the current state. The normalizer is constant in x.',
    [x,z,schedule,[m`$C$`,'Log-density term independent of x for fixed time and condition.']],
    m`With mean $2$, state $3$, and variance $1/4$, the score is $-(3-2)/(1/4)=-4$.`,
    'The score points back toward the conditional mean. The denominator is the variance.'),
  sdeExtension:eq(34,'Score-corrected SDE with the prescribed marginals',m`\begin{aligned}
    dX_t={}&[u_t^{\rm target}(X_t)+\tfrac12\sigma_t^2 s_t(X_t)]\,dt\\
         &+\sigma_t\,dW_t
    \end{aligned}`,
    'Add stochastic dynamics to an ODE without changing the intended one-time marginals.',
    'Use the original marginal transport drift and a score correction together with Brownian noise.',
    [x,u,score,sigma,[m`$dW_t$`,'Brownian increment.']],
    m`For transport drift $3$, score $-1$, and $\sigma_t=2$, the total SDE drift is $3-2=1$.`,
    'The correction is the marginal score. Exact equality of marginal laws is a continuous-time statement under the model assumptions.'),
  cancelDiffusion:eq(34,'Density cancellation in the SDE extension',m`\begin{aligned}
    p_t s_t&=p_t\nabla_x\log p_t=\nabla_x p_t\\
    -\tfrac12\sigma_t^2\nabla\!\cdot(p_t s_t)+\tfrac12\sigma_t^2\Delta p_t&=0
    \end{aligned}`,
    'See why the added drift compensates for diffusion in the density equation.',
    'The divergence of the density times its score is the Laplacian of density. With sigma depending only on time the two terms cancel.',
    [score,sigma,[m`$\nabla\cdot$`,'Divergence, the sum of component derivatives of a vector field.'],[m`$\Delta$`,'Laplacian, the sum of second spatial derivatives.']],
    m`In one dimension $p_t s_t=p_t'$ so differentiating once gives $p_t''$ in both terms.`,
    'The cancellation concerns marginal density, not the noise along a single sampled path.'),
  langevin:eq(35,'Langevin dynamics for a fixed density',m`dX_t=\tfrac12\sigma_t^2\nabla_x\log p(X_t)\,dt+\sigma_t\,dW_t`,
    'Use the fixed-target special case of the score-corrected SDE.',
    'Follow the score while introducing the matching amount of Brownian noise.',
    [x,sigma,[m`$p$`,'Stationary target density for these dynamics.'],[m`$dW_t$`,'Brownian increment.']],
    m`For a standard Gaussian, the score at $x=2$ is $-2$. With $\sigma_t=1$, the drift there is $-1$.`,
    'Both drift and noise are important. Following only the score would tend to concentrate trajectories at modes.'),
  csm:eq(36,'Conditional Gaussian score matching',m`\begin{aligned}
    s_t^{\rm target}(x_t\mid z)&=-\epsilon/\beta_t\\
    \mathcal L_{\rm CSM}(\theta)&=\mathbb E_{t,z,\epsilon}
         [\|s_t^\theta(x_t)+\epsilon/\beta_t\|^2]
    \end{aligned}`,
    'Train the score network against the known conditional target.',
    'Insert the sampled displacement into the Gaussian score. Compare predicted and target scores in squared-error units.',
    [z,eps,schedule,weights,[m`$s_t^\theta$`,'Predicted marginal score.']],
    m`For $\epsilon=1$ and $\beta_t=1/2$, the conditional score target is $-2$.`,
    'Use states from the chosen Gaussian path and avoid evaluating the divided expression at the zero-noise endpoint.'),
  scoreWeight:eq(36,'Rewrite the score loss with its time weight',m`\left\|s_t^\theta(x_t)+\frac{\epsilon}{\beta_t}\right\|^2
    =\frac{1}{\beta_t^2}\left\|\beta_t s_t^\theta(x_t)+\epsilon\right\|^2`,
    'Keep track of what changes when switching from score to noise units.',
    'Factor the inverse noise scale inside the norm, then square that factor.',
    [eps,schedule,[m`$s_t^\theta$`,'Network score in inverse-location units.']],
    m`With $\beta_t=1/2$, squared error in noise units must be multiplied by $4$ to match the score loss.`,
    'Because beta varies with time, removing the weight changes the overall objective.'),
  dmLoss:eq(37,'Joint velocity and score loss in the lecture',m`\mathcal L_{\rm DM}(\theta)=\mathcal L_{\rm CFM}(\theta)+\mathcal L_{\rm CSM}(\theta)`,
    'Train both a velocity and a score predictor in the formulation shown on the slide.',
    'Add the conditional flow matching loss to the conditional score matching loss.',
    [[m`$\mathcal L_{\rm CFM}$`,'Squared velocity prediction loss.'],[m`$\mathcal L_{\rm CSM}$`,'Squared score prediction loss.'],weights],
    m`Velocity and score losses of $2$ and $1$ give a combined loss of $3$ with the slide’s unit weights.`,
    'Two heads can share a network. The Gaussian-path relation later gives a way to convert between predictors where its assumptions hold.'),
  noisePrediction:eq(38,'Convert the score prediction to a noise prediction',m`\epsilon_t^\theta(x_t)=-\beta_t s_t^\theta(x_t)`,
    'Use a predictor whose output can be directly compared to the sampled noise.',
    'Multiply the score by the negative noise scale to get the noise prediction.',
    [x,schedule,[m`$s_t^\theta,\epsilon_t^\theta$`,'Predicted score and equivalent predicted noise.']],
    m`A score prediction of $-2$ with noise scale $1/2$ corresponds to predicted noise $1$.`,
    'The minus sign comes from the Gaussian score’s direction back toward the mean.'),
  noiseMse:eq(38,'Unweighted noise prediction loss',m`\mathcal L_{\epsilon}(\theta)=
    \mathbb E_{t,z,\epsilon}\bigl[\|\epsilon_t^\theta(x_t)-\epsilon\|^2\bigr]`,
    'Train directly on noise prediction errors without the inverse-square score weight.',
    'Subtract the Gaussian noise actually used to corrupt the input, square the error, and average.',
    [x,z,eps,weights,[m`$\epsilon_t^\theta$`,'Noise predictor.']],
    m`Prediction $1/2$ for a target noise draw of $1$ gives error $1/4$.`,
    'This is the DDPM-style simplified objective in the lecture. It reweights score errors across noise levels.'),
  eliminate:eq(40,'Eliminate the mean clean endpoint',m`\begin{aligned}
    x&=\alpha_t m_z+\beta_t m_\epsilon\\
    u_t(x)&=\dot\alpha_t m_z+\dot\beta_t m_\epsilon\\
    \alpha_t u_t(x)-\dot\alpha_t x
      &=(\alpha_t\dot\beta_t-\dot\alpha_t\beta_t)m_\epsilon
    \end{aligned}`,
    'Isolate the average noise from the marginal sample and velocity relations.',
    'Take conditional expectations at a fixed time and state. Multiply and subtract so the two clean terms cancel.',
    [x,u,schedule,dot,[m`$m_z,m_\epsilon$`,'Conditional mean clean example and mean noise given the same state and time.']],
    m`At $t=1/2$ with the straight schedule, the coefficient on $m_\epsilon$ is $(1/2)(-1)-1(1/2)=-1$.`,
    'Use the same Gaussian schedule in the two equations before eliminating the common clean term.'),
  velocityScore:eq(40,'Schedule-dependent velocity-to-score conversion',m`s_t(x)=
    \frac{\alpha_t u_t(x)-\dot\alpha_t x}{\beta_t^2\dot\alpha_t-\alpha_t\dot\beta_t\beta_t}`,
    'Derive the marginal score from a velocity field for the same Gaussian path.',
    'Replace the mean noise by minus beta times the score in the preceding equation, then divide by the resulting coefficient.',
    [x,u,score,schedule,dot],
    m`With the straight schedule at $t=1/2$, $x=2$, and $u_t=2$, the result is $(1-2)/(1/2)=-2$.`,
    'The denominator must be nonzero. The transformation depends on both time and the current state.'),
  ddpmSchedule:eq(42,'Original DDPM discrete variance schedule',m`\alpha_t=1-\beta_t,\qquad
    \bar\alpha_t=\prod_{j=1}^{t}\alpha_j`,
    'Build the cumulative signal schedule in the original DDPM notation.',
    'Subtract each step’s variance from one, then multiply the resulting signal-retention factors through the chosen timestep.',
    [[m`$t$`,'Integer corruption step, increasing from clean data toward noise.'],[m`$\beta_t$`,'Original DDPM variance added at this step.'],[m`$\bar\alpha_t$`,'Product of the retained signal factors.']],
    m`For $\beta_1=\beta_2=1/2$, both $\alpha$ values are $1/2$ and $\bar\alpha_2=1/4$.`,
    'Original DDPM beta is a per-step variance. The earlier continuous Gaussian path’s beta was a standard deviation.'),
  ddpmCorruption:eq(42,'Direct DDPM corruption at a sampled integer timestep',m`x_t=\sqrt{\bar\alpha_t}\,x_0+\sqrt{1-\bar\alpha_t}\,\epsilon`,
    'Build the input for DDPM noise prediction without iterating every forward corruption step.',
    'Scale the clean image and independent unit Gaussian noise by the square roots of their respective variance factors.',
    [[m`$x_0$`,'Clean training image in original DDPM notation.'],[m`$x_t$`,'Corrupted image after t steps.'],[m`$\bar\alpha_t$`,'Cumulative signal retention.'],eps],
    m`With $\bar\alpha_t=1/4$, $x_0=4$, and $\epsilon=0$, the corrupted input is $2$.`,
    'The noise target is the Gaussian draw used in this expression.'),
  ddpmReverse:eq(43,'Original DDPM reverse step',m`x_{t-1}=\frac{1}{\sqrt{\alpha_t}}\left(
    x_t-\frac{1-\alpha_t}{\sqrt{1-\bar\alpha_t}}\epsilon_\theta(x_t,t)\right)+\sigma_t z`,
    'Advance from a noisy state to a cleaner state using the trained predictor.',
    'Form the scheduled mean correction from the predicted noise and then add the sampler’s noise term.',
    [[m`$x_t,x_{t-1}$`,'Current and next cleaner states.'],[m`$\epsilon_\theta$`,'Trained noise predictor.'],[m`$\sigma_t z$`,'Reverse-step noise with z standard Gaussian for t > 1 and zero for t = 1.'],[m`$\alpha_t,\bar\alpha_t$`,'Discrete step and cumulative signal factors.']],
    m`If $x_t=2,\sqrt{\alpha_t}=1/2,\epsilon_\theta=0$, and the noise term vanishes, the next state is $4$.`,
    'The reverse process is stochastic when its noise term is active, even after the first draw has been fixed.'),
  tutorialDdim:eq(46,'Additive-noise DDIM-like tutorial sampler',m`\begin{aligned}
    \lambda&=\frac{\sqrt t}{\sqrt{t-\Delta t}+\sqrt t}\\
    x_{t-\Delta t}&=x_t+\lambda(f_\theta(x_t,t)-x_t)
    \end{aligned}`,
    'Read the specific deterministic update on slide 46 using the referenced tutorial’s predictor convention.',
    'Scale the predicted previous-state displacement and add it to the current sample without a new noise draw.',
    [[m`$t,\Delta t$`,'Current noise time and positive backward step size.'],[m`$f_\theta$`,'Predictor of the previous-state conditional mean in this illustrative rule.'],[m`$\lambda$`,'Ratio determined by the additive-noise schedule.']],
    m`At $t=1,\Delta t=3/4$, $\lambda=1/(1/2+1)=2/3$. If $x_t=3$ and $f_\theta=0$, the next state is $1$.`,
    'The tutorial uses the previous-state prediction, while the standard DDIM noise-prediction parameterization below uses different coefficients.'),
  ddimVelocity:eq(47,'Write the tutorial DDIM update as a displacement field',m`\begin{aligned}
    v_t(x_t)&=\frac{\lambda}{\Delta t}(f_\theta(x_t,t)-x_t)\\
    x_{t-\Delta t}&=x_t+\Delta t\,v_t(x_t)
    \end{aligned}`,
    'Express the deterministic backward step in the form of an ODE-style update.',
    'Divide the displacement by the positive step size to get the reverse-step vector; multiplying back gives the same update.',
    [[m`$v_t$`,'Displacement per positive backward step size.'],[m`$f_\theta$`,'Previous-state predictor of the tutorial.'],[m`$\Delta t,\lambda$`,'Positive step size and schedule ratio.']],
    m`Displacement $-2$ over a backward step of size $1/2$ gives $v_t=-4$.`,
    'This is a velocity in the direction of the reverse update. The timestep itself decreases.'),
  ddimClean:eq(46,'Original DDIM clean estimate from predicted noise',m`\hat x_0=
    \frac{x_t-\sqrt{1-\bar\alpha_t}\,\hat\epsilon}{\sqrt{\bar\alpha_t}}`,
    'Use the standard discrete noise-prediction parameterization with a DDPM-trained predictor.',
    'Undo the forward corruption formula using the estimated noise and the current signal coefficient.',
    [[m`$\hat x_0$`,'Clean estimate for the current step.'],[m`$\hat\epsilon$`,'Noise predicted at the current sample.'],[m`$\bar\alpha_t$`,'Original DDPM schedule evaluated at the current step.']],
    m`For $x_t=2,\sqrt{\bar\alpha_t}=1/2$, and predicted noise $0$, the clean estimate is $4$.`,
    'This supplement uses the original DDIM notation. Its predictor is a noise vector rather than a previous-state mean.'),
  ddimStep:eq(46,'Original deterministic DDIM update',m`x_s=\sqrt{\bar\alpha_s}\,\hat x_0+\sqrt{1-\bar\alpha_s}\,\hat\epsilon,\qquad s<t`,
    'Sample a cleaner state with the same estimated clean signal and noise direction.',
    'Pick the cleaner schedule time s and combine the clean estimate and predicted noise with that time’s coefficients.',
    [[m`$s,t$`,'Cleaner and current integer schedule indices.'],[m`$\bar\alpha_s$`,'Cumulative signal factor at the cleaner timestep.'],[m`$\hat x_0,\hat\epsilon$`,'Estimates computed from the current state.']],
    m`At the clean endpoint $\bar\alpha_0=1$, this update returns $\hat x_0$.`,
    'There is no new Gaussian draw in the deterministic setting. The start can still be random.'),
  policy:eq(52,'Action policy conditioned on state or observations',m`\pi(a_t\mid s_t),\qquad A_t\sim p_\theta(\cdot\mid O_t)`,
    'Express the distribution used to decide how a robot should act.',
    'Condition on the current state in the basic definition, or sample an action chunk using a window of observations in Diffusion Policy.',
    [[m`$a_t,s_t$`,'One action and robot state at decision time t.'],[m`$A_t,O_t$`,'Action chunk and observation history.'],weights],
    'Seeing the same obstacle can support both a left route and a right route under one policy.',
    'Here the state symbol s is unrelated to the score notation in earlier lessons.'),
  energyUpdate:eq(57,'Langevin refinement for an energy landscape',m`a^+=a-\eta\nabla U(a)+\sqrt{2\eta}\,\xi,\qquad \xi\sim\mathcal N(0,I)`,
    'Read how a gradient and random spread can both influence an action refinement step.',
    'Move a small distance down the energy gradient and add a scaled Gaussian draw.',
    [[m`$a^+,a$`,'Next and current candidate action.'],[m`$U$`,'Energy for a target proportional to the exponential of minus U.'],[m`$\eta,\xi$`,'Positive step size and unit Gaussian draw.']],
    m`At $a=1,\eta=1/8,\nabla U(a)=2,\xi=1$, the next candidate is $1-1/4+1/2=5/4$.`,
    'This fixed-target illustration motivates stochastic refinement. The actual action diffusion uses its denoising schedule.'),
  actionLoss:eq(63,'Conditional noise prediction on action chunks',m`\mathcal L(\theta)=\mathbb E\!\left[
    \|\epsilon^k-\epsilon_\theta(O_t,A_t^k,k)\|^2\right]`,
    'Train an action denoiser using corrupted demonstrations and their conditions.',
    'Corrupt a clean action chunk with known noise. Compare that noise with the network’s prediction under the observations.',
    [[m`$O_t$`,'Observation history at physical time t.'],[m`$A_t^k$`,'Action chunk after k noise steps.'],[m`$\epsilon^k$`,'Sampled noise target used in the corruption.'],[m`$k$`,'Diffusion iteration, distinct from robot time.']],
    m`For one action coordinate with target noise $2$ and prediction $1$, the squared error is $1$.`,
    'The expectation averages over demonstrations, noise levels and draws. The condition is held fixed for the planning call.'),
  actionReverse:eq(63,'Scheduled reverse update in action space',m`\begin{aligned}
    A_t^{k-1}&=\alpha\big[A_t^k-\gamma\,\epsilon_\theta(O_t,A_t^k,k)\big]+\eta_k\\
    \eta_k&\sim\mathcal N(0,\sigma^2 I)
    \end{aligned}`,
    'Refine an action chunk at a fixed control time.',
    'Use the condition and diffusion index to predict the correction. Apply scheduler coefficients and, for a stochastic step, add noise.',
    [[m`$A_t^k,A_t^{k-1}$`,'Current and cleaner action estimates.'],[m`$\alpha,\gamma,\sigma$`,'Scheduler coefficients for the current denoising update.'],[m`$O_t$`,'Fixed condition for this planning call.']],
    m`For one coordinate with $A_t^k=5$, $\alpha=1$, $\gamma=1/2$, prediction $4$, and no added noise, the next estimate is $3$.`,
    'The action estimate changes here while the physical robot time stays fixed.'),
  horizons:eq(67,'Prediction and execution horizons',m`A_t=(a_t,\ldots,a_{t+T_p-1}),\qquad
    1\le T_a\le T_p`,
    'Choose how much of a denoised action sequence to execute before planning again.',
    'Predict a full sequence, execute a prefix, then infer a new sequence from updated observations.',
    [[m`$T_p$`,'Number of actions in the prediction horizon.'],[m`$T_a$`,'Number executed before replanning.'],[m`$t$`,'Physical control index.']],
    m`For $T_p=4,T_a=2$, plan actions 0 through 3, execute 0 and 1, and start the next plan at 2.`,
    'Executing a shorter prefix makes later actions responsive to fresh observations.'),
  comparison:eq(73,'Percentage-point difference and relative improvement',m`\Delta_{\rm pp}=100(r_{\mathrm{new}}-r_{\mathrm{base}}),\qquad
    \Delta_{\rm rel}=\frac{r_{\mathrm{new}}-r_{\mathrm{base}}}{r_{\mathrm{base}}}`,
    'Report a benchmark comparison with the appropriate units.',
    'Subtract the fractional rates for an absolute gain. Divide the gain by the baseline to obtain a relative gain.',
    [[m`$r_{\mathrm{new}},r_{\mathrm{base}}$`,'Rates as fractions of one.'],[m`$\Delta_{\rm pp}$`,'Difference in percentage points.'],[m`$\Delta_{\rm rel}$`,'Relative improvement, expressed as a percentage after multiplying by 100.']],
    m`Going from $1/2$ to $3/4$ gives a gain of $25$ percentage points and a relative improvement of $50\%$.`,
    'Averaging task-level relative improvements differs from subtracting aggregate scores. Relative improvement requires a nonzero baseline.'),
  iou:eq(76,'Push-T overlap by intersection over union',m`\mathrm{IoU}=\frac{|A\cap B|}{|A|+|B|-|A\cap B|}`,
    'Quantify how closely the object footprint overlaps the target footprint.',
    'Divide the overlap by the combined area, counting the shared area once.',
    [[m`$A,B$`,'Current and target object footprints.'],[m`$|\cdot|$`,'Area of a footprint or region.']],
    m`If both areas are $4$ with overlap $2$, the union is $6$ and IoU is $1/3$.`,
    'A success criterion may also depend on end-effector pose or other task conditions.')
};

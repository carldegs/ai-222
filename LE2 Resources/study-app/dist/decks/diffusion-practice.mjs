const m = String.raw;
const solve = (text, math) => ({text,math});
const euler = m`X_{t+h}=X_t+h\,u_t(X_t)`;
const em = m`X_{t+h}=X_t+h\,u_t(X_t)+\sigma_t\sqrt h\,\epsilon_t`;
const path = m`x_t=tz+(1-t)\epsilon,\qquad u_t^{\rm target}=z-\epsilon`;
const score = m`s_t^{\rm target}(x_t\mid z)=-\epsilon/\beta_t`;
const clean = m`\hat x_0=(x_t-\sqrt{1-\bar\alpha_t}\,\hat\epsilon)/\sqrt{\bar\alpha_t}`;
const act = m`A_t^{k-1}=\alpha[A_t^k-\gamma\epsilon_\theta(O_t,A_t^k,k)]+\eta_k`;

export const examples = [
  {
    slide:11,discussion:11,title:'Re-evaluate velocity after the first Euler step',kind:'ODE',
    problem:m`Take $u_t(x)=x$, $X_0=2$, and $h=1/2$. Compute the two Euler updates that reach time 1.`,
    hint:'The velocity for each step equals the point at the start of that step.',
    solution:[solve('Use the current state in the Euler rule.',euler),solve('The first velocity is 2.',m`X_{1/2}=2+\tfrac12(2)=3`),solve('Recompute the second velocity at state 3.',m`X_1=3+\tfrac12(3)=\tfrac92`)],
    takeaway:'Using the original velocity in both updates would approximate a different path.',
    trap:'Time 1 takes two updates of size one half.',
    practice:{problem:m`Use the same initial state and step size, but replace the field by constant $u_t(x)=2$.`,
      solution:[solve('The first update adds one.',m`X_{1/2}=2+1=3`),solve('The second update adds the same amount.',m`X_1=3+1=4`)]}
  },
  {
    slide:21,discussion:19,title:'Separate the two parts of an SDE update',kind:'Euler–Maruyama',
    problem:m`A scalar step starts at 2, with $h=1/4$, drift 4, diffusion coefficient 2, and noise draw $-1/2$. Compute the next state and the variance of its noise term before the draw.`,
    hint:'Use h for drift and the square root of h for the Gaussian draw.',
    solution:[solve('Write the update.',em),solve('Drift contributes one and diffusion contributes negative one half.',m`X_{t+h}=2+\tfrac14(4)+2\cdot\tfrac12(-\tfrac12)=\tfrac52`),solve('Square the coefficient of the standard Gaussian to get its variance.',m`\sigma_t^2h=4\cdot\tfrac14=1`)],
    takeaway:'A realized increment and the variance of its sampling distribution are different quantities.',
    trap:'The supplied Gaussian draw is scaled by one half from the step size before multiplying by the diffusion coefficient.',
    practice:{problem:'Repeat the next-state calculation with zero diffusion coefficient.',
      solution:[solve('The diffusion term vanishes.',m`\sigma_t\sqrt h\,\epsilon_t=0`),solve('The result is the Euler update.',m`X_{t+h}=2+\tfrac14(4)=3`)]}
  },
  {
    slide:29,discussion:29,title:'Recover a conditional Gaussian velocity with two routes',kind:'Probability path',
    problem:m`At a fixed time, let $\alpha_t=1/2$, $\beta_t=1/4$, $\dot\alpha_t=1$, and $\dot\beta_t=-1$. The clean sample is 2, and the noisy input is $3/2$. Recover the draw and the derivative of this conditional path.`,
    hint:'Solve the sample equation for the noise, then keep that draw fixed in the derivative.',
    solution:[solve('Recover the noise from the observed deviation.',m`\epsilon=\frac{x-\alpha_t z}{\beta_t}=(3/2-1)/(1/4)=2`),solve('Take the time derivative at the recovered draw.',m`u_t^{\rm target}(x\mid z)=\dot\alpha_t z+\dot\beta_t\epsilon=2-2=0`),solve('The combined field expression gives the same answer.',m`\dot\alpha_t z+\frac{\dot\beta_t}{\beta_t}(x-\alpha_t z)=2-4(1/2)=0`)],
    takeaway:'The path derivative can be computed from either the saved noise or its reconstructed value.',
    trap:'When solving for the noise divide by the standard deviation, not the variance.',
    practice:{problem:m`Use $x=1$ and keep all other values. Find the noise draw and target.`,
      solution:[solve('The point is the conditional mean.',m`\epsilon=(1-1)/(1/4)=0`),solve('Only the clean coefficient contributes.',m`u_t^{\rm target}=1(2)-0=2`)]}
  },
  {
    slide:30,discussion:30,title:'Compare conditional and marginal squared loss',kind:'Conditional flow matching',
    problem:'At the same time and state, the conditional velocity takes values −2 and 2 with equal probability. The network predicts 1. Find the marginal target, the marginal loss, and the expected conditional loss.',
    hint:'Average the targets before taking their squared error for the marginal objective.',
    solution:[solve('Take the posterior-weighted average of the targets.',m`b=\tfrac12(-2)+\tfrac12(2)=0`),solve('The squared error to the marginal target is one.',m`L_{\rm FM}=(1-0)^2=1`),solve('Average the two conditional squared errors.',m`L_{\rm CFM}=\tfrac12[(1-(-2))^2+(1-2)^2]=5`)],
    takeaway:'The extra four units come from target variation independent of the model prediction.',
    trap:'The two losses generally have different values even when their optimizing predictions agree.',
    practice:{problem:'Change the prediction to 0. What remains of the two losses?',
      solution:[solve('The marginal target is matched exactly.',m`L_{\rm FM}=(0-0)^2=0`),solve('Individual targets still differ from their mean.',m`L_{\rm CFM}=\tfrac12(4+4)=4`)]}
  },
  {
    slide:34,discussion:34,title:'Combine a transport drift and a score correction',kind:'SDE extension',
    problem:m`At a given point the marginal transport velocity is 3, the marginal score is $-1$, and $\sigma_t=2$. Find the new drift. What diffusion term remains?`,
    hint:'The coefficient on the score is half of the squared diffusion coefficient.',
    solution:[solve('Take the extra score coefficient from the SDE.',m`c_t=\sigma_t^2/2=4/2=2`),solve('Add the correction to the transport velocity.',m`u_t+c_t s_t=3+2(-1)=1`),solve('The centered Brownian term still has its own coefficient.',m`\sigma_t\,dW_t=2\,dW_t`)],
    takeaway:'The score correction changes the drift and is paired with continuing Brownian noise.',
    trap:'The equation requires the marginal score when used to generate along the marginal path.',
    practice:{problem:'What happens to the drift and Brownian term if σ is zero?',
      solution:[solve('The score correction is zero.',m`c_t s_t=0`),solve('The remaining model is deterministic.',m`dX_t=3\,dt`)]}
  },
  {
    slide:38,discussion:37,title:'Compare the score error and its noise-unit version',kind:'Score and noise',
    problem:m`At one time, $\beta_t=1/2$ and the draw is $\epsilon=1$. The network predicts score $-1$. Find the score target, predicted noise, and each squared error.`,
    hint:'Multiply predicted score by negative beta, and divide negative true noise by beta for the score target.',
    solution:[solve('Compute the conditional score target.',m`s^{\rm target}=-1/(1/2)=-2`),solve('Convert the predicted score to noise units.',m`\hat\epsilon=-(1/2)(-1)=\tfrac12`),solve('Compare the residuals in their own units.',m`(-1-(-2))^2=1,\quad(1/2-1)^2=\tfrac14`)],
    takeaway:'Here the score squared error is four times the noise squared error, matching the inverse-square weight.',
    trap:'Dropping that time-dependent weight changes the loss used across different noise levels.',
    practice:{problem:'Use a predicted score of −2. Compute the two errors.',
      solution:[solve('The score now matches its target.',m`(-2-(-2))^2=0`),solve('Its noise conversion matches the draw too.',m`[-(1/2)(-2)-1]^2=0`)]}
  },
  {
    slide:42,discussion:41,title:'Build a directly noised DDPM training input',kind:'Discrete DDPM',
    problem:m`In the original DDPM schedule $\beta_1=\beta_2=1/4$. Let $x_0=4$ and use $\epsilon=0$ at $t=2$. Find $\bar\alpha_2$ and the resulting input to the noise predictor.`,
    hint:'Multiply the retained signal factors before taking a square root.',
    solution:[solve('Each per-step signal factor is three quarters.',m`\alpha_1=\alpha_2=1-\tfrac14=\tfrac34`),solve('Multiply their cumulative factors.',m`\bar\alpha_2=(3/4)^2=\tfrac9{16}`),solve('The given zero noise contribution leaves just scaled clean signal.',m`x_2=\tfrac34(4)+0=3`)],
    takeaway:'The predictor is trained on a direct sample at the selected step, without iterating the forward chain.',
    trap:'Use the square root of cumulative signal retention to scale clean data.',
    practice:{problem:m`Keep the clean sample and zero noise but train at $t=1$.`,
      solution:[solve('There is only one retention factor.',m`\bar\alpha_1=\tfrac34`),solve('Evaluate the clean contribution exactly.',m`x_1=\sqrt{3/4}\cdot4=2\sqrt3`)]}
  },
  {
    slide:43, discussion:43, title:'Separate predicted noise from fresh sampler noise', kind:'Reverse DDPM step',
    problem:m`Two runs reach the same scalar state $x_t$ at the same intermediate DDPM step. After using its noise prediction, the model gives reverse mean $\mu_\theta=3$. The schedule sets $\sigma_t=1/2$. Run A draws $z=-1$ and run B draws $z=1$. Compute both next states. Which quantities could you reuse between the two runs at this step?`,
    hint:'The supplied mean already includes the model’s predicted noise correction.',
    solution:[
      solve('Read the last line of the update as a mean plus a random offset.',m`x_{t-1}=\mu_\theta(x_t,t)+\sigma_t z`),
      solve('Substitute the two draws.',m`x_{t-1}^{A}=3+(1/2)(-1)=5/2,\qquad x_{t-1}^{B}=3+(1/2)(1)=7/2`),
      solve('At the shared state and time, a fixed deterministic network gives the same noise prediction and reverse mean. The two fresh draws account for the different outputs. At the following step the inputs differ, so each run needs its own new prediction.')
    ],
    takeaway:'A noise prediction tells the sampler how to form its reverse mean. The independent draw samples around that mean.',
    trap:'Subtracting predicted noise again from the supplied mean would apply the denoising correction twice.',
    practice:{
      problem:m`Two runs reach the same $x_1$ with a final reverse mean of 3. Apply Algorithm 2 on slide 43. What is $x_0$ in each run, and could runs from different $x_1$ values end differently?`,
      solution:[solve('The final update sets the sampler draw to zero.',m`x_0=\mu_\theta(x_1,1)+\sigma_1\cdot 0=3`),solve('Both runs here give 3. Different final-step inputs can give different means, so removing the last random offset does not make every run produce the same sample.')]
    }
  },
  {
    slide:46,discussion:46,title:'Take one backward step with the tutorial DDIM rule',kind:'Deterministic sampling',
    problem:m`Use the lecture’s additive-noise tutorial rule with $t=1$, $\Delta t=3/4$, $x_t=6$, and previous-state mean prediction $f_\theta=3$. Find $\lambda$ and the next state.`,
    hint:'The next timestep is one quarter. Insert the predicted previous state, not a Gaussian noise draw.',
    solution:[solve('Compute the square-root ratio.',m`\lambda=\sqrt{1}/(\sqrt{1/4}+\sqrt{1})=\tfrac23`),solve('Find the predicted displacement.',m`f_\theta-x_t=3-6=-3`),solve('Add the scaled displacement to the current point.',m`x_{1/4}=6+\tfrac23(-3)=4`)],
    takeaway:'Once the start, schedule, and predictor are fixed, the update has no new randomness.',
    trap:'The additive-noise tutorial’s f predicts previous state, while the original DDIM equation reuses predicted noise.',
    practice:{problem:'Keep the same start and times, but use previous-state prediction 0.',
      solution:[solve('The schedule ratio stays the same.',m`\lambda=\tfrac23`),solve('The new displacement changes the result.',m`x_{1/4}=6+\tfrac23(0-6)=2`)]}
  },
  {
    slide:63,discussion:63,title:'Refine one action at a fixed observation time',kind:'Action denoising',
    problem:m`At physical time 7, an action coordinate is $A_7^k=4$. Use $\alpha=1/2$, $\gamma=1$, predicted noise 2, and added noise 0. Compute the next action estimate and give its indices.`,
    hint:'Subtract the predicted correction before the outer scaling. The robot time does not advance.',
    solution:[solve('Use the scheduled reverse action update.',act),solve('Apply the current condition’s prediction.',m`A_7^{k-1}=\tfrac12[4-1(2)]+0=1`),solve('The denoising index decreases by one. The physical time remains 7.')],
    takeaway:'Refining a candidate action chunk is different from executing that chunk.',
    trap:'Changing the physical index would replace the condition before this planning call finishes.',
    practice:{problem:'Keep all inputs but add a sampler noise realization of one half.',
      solution:[solve('Add noise after the mean update.',m`A_7^{k-1}=1+\tfrac12=\tfrac32`),solve('Both refinements condition on the same observation.')]}
  },
  {
    slide:73,discussion:71,title:'Report absolute and relative gains separately',kind:'Benchmark interpretation',
    problem:'A baseline succeeds on 50 of 100 trials. A policy succeeds on 75 of 100 under the same setup. Find the percentage-point gain and relative improvement.',
    hint:'Divide by the baseline only for relative improvement.',
    solution:[solve('Express both success rates as fractions.',m`r_{\rm base}=1/2,\qquad r_{\rm new}=3/4`),solve('Compute the absolute difference in percentages.',m`\Delta_{\rm pp}=75-50=25`),solve('Divide the fractional gain by the baseline rate.',m`\Delta_{\rm rel}=\frac{3/4-1/2}{1/2}=\tfrac12=50\%`)],
    takeaway:'These two statistics answer different questions about the same comparison.',
    trap:'Averaging relative gains across benchmarks is a different computation from taking a difference of aggregate rates.',
    practice:{problem:'Compare 25 of 100 with 50 of 100 successes instead.',
      solution:[solve('The absolute difference remains.',m`\Delta_{\rm pp}=50-25=25`),solve('The smaller baseline makes the relative gain larger.',m`\Delta_{\rm rel}=(1/2-1/4)/(1/4)=1=100\%`)]}
  }
];

const step = (formula,substitution,explanation) => ({formula,substitution,explanation});
const item = (slide,marks,prompt,answer,...steps) => ({slide,marks,prompt,answer,steps});

export const diffusionExam = {
  problems:[
    {
      title:'Simulate two steps from the same starting point',
      setup:m`Start at $X_0=1$, use constant drift 2 and step size $h=1/4$. For the stochastic model also use $\sigma_t=2$ and successive Gaussian draws $1$ and $-1$.`,
      parts:[
        item(11,2,'Find both Euler iterates for the deterministic model.',
          'Award 1 mark per correctly updated state.',
          step(euler,m`X_{1/4}=1+\tfrac14(2)=\tfrac32,\qquad X_{1/2}=\tfrac32+\tfrac12=2`)),
        item(21,3,'Find both Euler–Maruyama iterates for the stochastic model.',
          'Award 1 mark for the noise scale and 1 for each state.',
          step(em,m`X_{1/4}=1+\tfrac12+2(\tfrac12)(1)=\tfrac52`),
          step(em,m`X_{1/2}=\tfrac52+\tfrac12+2(\tfrac12)(-1)=2`)),
        item(21,3,'Find the variance of one step’s noise term. Explain why the identical final values in this example do not make the samplers equivalent.',
          'Award 1 mark for the variance formula, 1 for its value, and 1 for explaining that the chosen random terms happen to cancel while other draws need not.',
          step(m`\operatorname{Var}(\sigma_t\sqrt h\,\epsilon_t)=\sigma_t^2 h`,m`\operatorname{Var}=2^2(1/4)=1`))
      ]
    },
    {
      title:'Train from one straight Gaussian conditional path',
      setup:m`Use $\alpha_t=t$ and $\beta_t=1-t$. Take $z=2$, $\epsilon=-2$, and $t=1/2$. All states and predictions in this problem are scalar.`,
      parts:[
        item(32,3,'Find the noisy network input and conditional target velocity.',
          'Award 1 mark for using the schedule at one half, 1 for the input, and 1 for the velocity.',
          step(path,m`x_{1/2}=\tfrac12(2)+\tfrac12(-2)=0,\qquad u^{\rm target}=2-(-2)=4`)),
        item(36,3,'Find the conditional score and convert it to noise units.',
          'Award 1 mark for the correct score rule, 1 for the score, and 1 for recovering the noise with the right sign.',
          step(score,m`s^{\rm target}=-(-2)/(1/2)=4`),
          step(m`\epsilon=-\beta_t s^{\rm target}`,m`\epsilon=-(1/2)(4)=-2`)),
        item(38,2,'If the model predicts score 2, find the squared errors in score and noise units.',
          'Award 1 mark per squared error.',
          step(m`L_s=(s^\theta-s^{\rm target})^2,\quad L_\epsilon=(-\beta_t s^\theta-\epsilon)^2`,
            m`L_s=(2-4)^2=4,\qquad L_\epsilon=(-1-(-2))^2=1`))
      ]
    },
    {
      title:'Use a discrete schedule for training and sampling',
      setup:m`Use the original DDPM notation with $\beta_1=\beta_2=1/4$. For training take $x_0=4$ and supplied noise $\epsilon=0$ at $t=2$.`,
      parts:[
        item(42,3,'Compute the cumulative signal factor at step 2 and the corresponding noised input.',
          'Award 1 mark for the per-step factors, 1 for their product, and 1 for the input.',
          step(m`\alpha_j=1-\beta_j,\qquad\bar\alpha_2=\alpha_1\alpha_2`,m`\alpha_1=\alpha_2=\tfrac34,\quad\bar\alpha_2=\tfrac9{16}`),
          step(m`x_t=\sqrt{\bar\alpha_t}x_0+\sqrt{1-\bar\alpha_t}\epsilon`,m`x_2=\tfrac34(4)+0=3`)),
        item(46,3,m`Start from $x_2=3$ and predicted noise zero. Find the clean estimate and the deterministic DDIM step straight to time zero.`,
          'Award 1 mark for the clean estimate’s formula, 1 for its value, and 1 for evaluating the clean-endpoint step.',
          step(clean,m`\hat x_0=3/(3/4)=4`),
          step(m`x_s=\sqrt{\bar\alpha_s}\hat x_0+\sqrt{1-\bar\alpha_s}\hat\epsilon`,m`x_0=1(4)+0=4`)),
        item(48,2,'Why can two DDPM runs with the same starting noise differ while two deterministic DDIM runs under the same settings agree?',
          'Award 1 mark for identifying fresh intermediate DDPM noise and 1 for explaining the fixed DDIM updates after the start.')
      ]
    },
    {
      title:'Plan an action chunk and compare two policies',
      setup:m`At robot time 0 a policy predicts four actions and executes only two before replanning. For one scalar denoising update, take action estimate $4$, $\alpha=1$, $\gamma=1/2$, noise prediction $2$, and added noise $0$.`,
      parts:[
        item(63,3,'Compute the new action estimate, state which index changes, and identify the condition.',
          'Award 1 mark for the value, 1 for moving from diffusion index k to k minus one, and 1 for retaining the observation history.',
          step(act,m`A_0^{k-1}=1[4-\tfrac12(2)]+0=3`)),
        item(67,2,'Which physical action indices are executed, and when does replanning begin?',
          'Award 1 mark for executing indices zero and one and 1 for replanning at index two using new observations.'),
        item(73,3,'A baseline succeeds on half the trials and this policy succeeds on three quarters. Compute the percentage-point increase and relative improvement.',
          'Award 1 mark for the percentage-point difference, 1 for dividing by the baseline, and 1 for the relative percentage.',
          step(m`\Delta_{\rm pp}=100(r_{\rm new}-r_{\rm base})`,m`\Delta_{\rm pp}=100(3/4-1/2)=25`),
          step(m`\Delta_{\rm rel}=(r_{\rm new}-r_{\rm base})/r_{\rm base}`,m`\Delta_{\rm rel}=(1/4)/(1/2)=1/2=50\%`))
      ]
    }
  ],
  theory:[
    item(4,2,'What is the difference between an individual trajectory and a time slice of a probability path?',
      'Award 1 mark for a trajectory being a sequence of positions for one sample and 1 for the time slice being a distribution across the population.'),
    item(30,2,'Why can you train against conditional velocities without knowing the marginal velocity at every training point?',
      'Award 1 mark for the marginal velocity being the posterior-weighted mean of the conditional target, and 1 for explaining that squared regression to conditional targets differs by parameter-independent target variation.'),
    item(34,2,'Why add a score term when adding Brownian diffusion to a transport ODE that already produces the desired marginals?',
      'Award 1 mark for noting that Brownian noise adds density spreading and 1 for explaining that the matching marginal score drift cancels that term under the model’s assumptions.'),
    item(38,2,'What happens to the weighting of small noise levels when removing the inverse-square factor from the rewritten score loss?',
      'Award 1 mark for identifying the original factor’s larger weight at small noise levels and 1 for recognizing the removal as reweighting across times.'),
    item(46,2,'What does the additive-noise tutorial predictor estimate, and how does that differ from the original DDIM noise-prediction parameterization?',
      'Award 1 mark for the conditional mean of the previous state in the tutorial, and 1 for the Gaussian noise prediction used with the discrete schedule in the original parameterization.'),
    item(70,2,'Why learn a conditional distribution over full action sequences when an obstacle admits two valid routes?',
      'Award 1 mark for explaining that a pointwise average can go between valid modes and 1 for explaining how sampling a sequence gives a consistent route over several actions.')
  ]
};

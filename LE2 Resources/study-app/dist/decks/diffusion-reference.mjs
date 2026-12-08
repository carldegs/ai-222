import {diffusionEquations} from './diffusion-equations.mjs';

export const referenceOverview = {
  title:'Flow matching and diffusion at a glance',
  intro:'Locate the observed state, the network prediction, and the direction of time before choosing an update. The continuous lecture runs noise to data. The original DDPM and DDIM schedules index forward corruption from clean data.',
  rows:[
    {name:'ODE and Euler',slide:11,when:'Generate with a deterministic path given its initial noise.',step:'Evaluate velocity and multiply by the step size.',mechanism:'The solver returns states; the neural network predicts velocities.'},
    {name:'SDE and Euler–Maruyama',slide:21,when:'Allow fresh randomness along a trajectory.',step:'Add drift times the step and diffusion times the square root of the step times Gaussian noise.',mechanism:'Brownian increments have variance proportional to elapsed time.'},
    {name:'Gaussian path',slide:27,when:'Construct an intermediate training state from a clean example.',step:'Scale the clean example and a standard noise draw, then add.',mechanism:'The noise coefficient is a standard deviation.'},
    {name:'Conditional flow matching',slide:30,when:'Train without directly computing the marginal velocity.',step:'Regress to the sampled conditional velocity given noisy state and time.',mechanism:'After averaging target variation, the expected optimum agrees with marginal matching.'},
    {name:'Score-corrected SDE',slide:34,when:'Add stochastic paths while preserving the intended marginals.',step:'Add a marginal score drift paired with Brownian diffusion.',mechanism:'The added drift and diffusion cancel in the marginal density equation.'},
    {name:'Score and noise matching',slide:38,when:'Choose how to represent the denoising prediction.',step:'Multiply a predicted score by the negative noise scale to obtain predicted noise.',mechanism:'Removing the inverse-square factor changes time weights.'},
    {name:'Original DDPM',slide:43,when:'Sample by iteratively reversing discrete corruption.',step:'Predict noise, form the scheduled mean, and usually add a fresh draw.',mechanism:'The supplied algorithm sets the added draw to zero on the last step.'},
    {name:'Deterministic DDIM',slide:46,when:'Repeat the same path given the same start and solver.',step:'Update using the predictor and schedule, with no new noise.',mechanism:'The slide’s additive-noise tutorial uses a previous-state predictor. The original noise-parameterized formula estimates a clean sample.'},
    {name:'Diffusion Policy',slide:63,when:'Choose a robot action sequence given observations.',step:'Denoise actions with the observation condition held fixed.',mechanism:'A diffusion iteration changes the estimate without moving the robot.'},
    {name:'Receding horizon',slide:67,when:'Maintain a plan while adapting to observations.',step:'Execute a prefix, observe, and replan the rest.',mechanism:'Prediction and execution horizons can differ.'}
  ]
};

export const referenceEquationContext = Object.fromEntries(Object.values(diffusionEquations).map(
  ({formula:[title],context:{purpose}})=>[title,purpose]
));

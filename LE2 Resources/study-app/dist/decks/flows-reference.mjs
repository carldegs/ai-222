import {flowEquations} from './flows-equations.mjs';

export const referenceOverview = {
  title:'Normalizing flows at a glance',
  intro:'Use the generative map to turn a base draw into data. Use its inverse and the inverse volume correction to score an observed example.',
  rows:[
    {name:'Reversible map',slide:3,when:'Choose between generating and scoring.',step:'Generate with U from a base draw. Invert a data point with V.',mechanism:'A bijection makes these two operations exact inverses.'},
    {name:'Scalar change of variables',slide:14,when:'Transform a one-dimensional density.',step:'At the inverse point, multiply the base density by the magnitude of the inverse derivative.',mechanism:'Use the upper tail in the CDF when the map decreases.'},
    {name:'Vector log density',slide:16,when:'Score an observed vector and train the flow.',step:'Add the base log-density and the inverse log absolute determinant.',mechanism:'The NLL negates and averages the resulting score.'},
    {name:'Affine coupling',slide:22,when:'Use a layer whose inverse is easy to evaluate.',step:'Copy one block. Use its values to scale and shift the other.',mechanism:'The inverse recovers conditioning values verbatim before reversing the affine operation.'},
    {name:'Triangular determinant',slide:23,when:'Compute the layer’s local density correction.',step:'Multiply inverse diagonal scales, or add their logarithms.',mechanism:'The inverse log determinant is the negative sum of forward log-scales.'},
    {name:'Composition',slide:24,when:'Transform all coordinates and build richer densities.',step:'Invert last-to-first and add layer log-determinants at their own inputs.',mechanism:'Alternating the copied block lets later layers update earlier unchanged coordinates.'},
    {name:'Training and evaluation',slide:28,when:'Fit to observed data and compare held-out scores.',step:'Use the inverse for likelihood and the forward map for sampling.',mechanism:'Compare bits per dimension only under a shared dataset and scoring convention.'}
  ]
};

export const referenceEquationContext = Object.fromEntries(Object.values(flowEquations).map(
  ({formula:[title],context:{purpose}})=>[title,purpose]
));

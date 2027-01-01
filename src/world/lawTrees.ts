import type {Tree} from './campus'
import {registerTrees} from './registeredTrees'
import {lawGrid} from './surveySites'

// The inventory oak at (648,-111) is the glazed lantern. Refit the
// neighbouring palm groups separately using the 3DEP crowns and the
// 2024 paving photograph, which resolves the individual planting beds.
export function lawTrees(trees:Tree[]){
  registerTrees(trees,lawGrid,[
    [[597.94,-107.74],[-32.873,-13.34,13.848,'palm',5.517,4.424,2.978,7,34,0xb9b2536a,0x7ea79ba7,0x814b7461]],
    [null,[-28.12,-15.533,16.741,'palm',5.418,4.954,3.087,7,37,0xb8bd6679,0x87999595,0x6c696a6c]],
    [[607,-111.03],[-23.176,-16.079,18.049,'palm',4.749,4.466,3.093,7,38,0xb8af54b0,0xc1609c5b,0x7e88899b]],
    [[611.7,-111.76],[-18.674,-16.714,13.145,'palm',6.173,4.859,1.311,7,33,0x85b08a75,0x87639197,0x8d8ba272]],
    [[619.33,-110.01],[-13.617,-16.326,17.061,'palm',5.552,4.380,-3.108,7,37,0xb7af9065,0x654d4b8f,0x508f416d]],
    [null,[-10.706,-14.235,12.861,'palm',5.082,4.294,2.443,7,33,0x95af617a,0x877d9b85,0x51725e78]],
    [null,[-10.819,-26.648,16.547,'palm',7.315,6.149,-2.751,7,37,0xb8b7636a,0x94a37b7f,0x81546072]],
    [[631.47,-109.89],[0.485,-14.654,10.351,'palm',5.192,4.099,1.764,7,31,0x88af4a87,0x9c89ab85,0x76595c78]],
    [null,[4.485,-14.715,12.536,'palm',4.604,4.543,-2.420,7,33,0xb6af8962,0x4a628068,0x809a748c]],
    [null,[4.495,-18.981,13.259,'palm',5.506,5.145,-2.448,7,33,0xb8b0886a,0x52a46c99,0x89554766]],
  ],[[648,-111]])
}

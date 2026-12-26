# Leaf model

EfficientNet-Lite0, fine-tuned for 54 classes: 52 leaf conditions on eleven crops, plus "another plant" and "not a leaf". Exported to ONNX and quantised to 8 bits (3.9 MB). It returns class scores and a 7 x 7 map of where it looked, and runs in the browser through ONNX Runtime Web.

## Results of the shipped 8-bit file

The app asks for the crop first, so each figure counts a photo as right when the best answer among that crop's conditions is right.

| Crop | Test photos | Correct | How independent is the test? |
|---|---|---|---|
| Grapes | 20 | 100% | Field photos, PlantDoc test split |
| Chilli (capsicum) | 17 | 94% | same |
| Apple | 29 | 83% | same |
| Tomato | 69 | 68% | same |
| Maize | 26 | 65% | same |
| Potato | 16 | 56% | same |
| **All six** | **177** | **75.1%** | 97.2% on 2,079 lab photos |
| Cotton | 56 | 96% | Held-back half of a second collection |
| Rice | 140 | 81% | same |
| Wheat | 166 | 76% | same |
| Soybean | 133 | 95% | Held-back photos of the training collection |
| Sugarcane | 308 | 88% | same |

**Read the last five with care.** A first version, trained without the second collections, was checked on them part-way through training. It scored 35% on rice, 44% on wheat and 81% on cotton, while scoring 68%, 98% and 100% on its own collection. Half of each second collection was then added to training, which gave the figures above. A farmer's phone is a third collection, so expect a drop again. For these five crops the app never says "very likely", asks the farmer to compare the signs, and says how it was tested.

The confidence is temperature-scaled on half of the field and second-collection photos. Over all of them, answers above 80% were right 92% of the time, 50 to 80% were right 69%, and below 50% were right 45%. "Healthy" is shown only above 95%. At that level none of the 1,333 photos of sick leaves in the tests passed as healthy; below it the app says there is no clear answer.

If less than 15% of the score lands on the chosen crop, the app says the leaf does not look like that crop. On the field photos that caught 97% of wrong-crop pairings and wrongly questioned 7% of correct ones.

## Data

| Source | Used for | Licence |
|---|---|---|
| [PlantVillage](https://github.com/spMohanty/PlantVillage-Dataset) | First 27 classes | See the dataset page |
| [PlantDoc](https://github.com/pratikkayal/PlantDoc-Dataset) | Field photos | CC BY 4.0 |
| [Paddy Doctor, via this repository](https://github.com/ai-agriculture-circuits-and-systems/paddy_disease_classification) | Rice | CC BY 4.0 |
| [Rice-Disease-Detection-](https://github.com/bvsteja117/Rice-Disease-Detection-) | Rice, second collection | None stated |
| [Wheat_disease_classification](https://github.com/hariompatil47/Wheat_disease_classification), [ACSE](https://github.com/Jack-2486/ACSE) | Wheat | None stated |
| [Wheat-Leaf-Diseases-Classification-](https://github.com/awadhks97/Wheat-Leaf-Diseases-Classification-) | Wheat, second collection | None stated |
| [cotton-leaf-disease-detection](https://github.com/DiyaSapra/cotton-leaf-disease-detection) | Cotton | None stated |
| [CottonDiseaseDetection](https://github.com/sarabatool483-spec/CottonDiseaseDetection) | Cotton, second collection | None stated |
| [Soybean leaf disease identification](https://github.com/yang-QAQ/gaoqiang_yangyubin_dongyanyan_Soybean-Leaf-Disease-Identification) | Soybean | None stated |
| [SugarcaneLeafDiseaseDetection](https://github.com/jonathan8538/SugarcaneLeafDiseaseDetection) | Sugarcane | MIT |
| [ImageNet samples](https://github.com/EliSchwartz/imagenet-sample-images) | "Not a leaf" | See the repository |

Photos are not included here. Where no licence is stated, ask the owner before any commercial use. Test photos that were near copies of training photos were removed.

## Limits

- Rice blast is taken for bacterial blight in about one of four second-collection photos.
- Sugarcane mosaic is missed as healthy in about one of five.
- Chilli uses the capsicum classes. Pulses, onion, mustard, groundnut and jowar have no photo check; the app uses its signs list.

## Rebuild

`data.py`, `train.py 5` and `export.py` make the six-crop model. `data2.py` adds the five new crops and `split.py` halves the second collections. `train2.py 3` continues from an earlier checkpoint of the same script, and `export2.py` writes and measures the 8-bit file. About two hours on two CPU cores.

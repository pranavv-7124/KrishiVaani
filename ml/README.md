# Leaf model

EfficientNet-Lite0, fine-tuned for 29 classes: 27 leaf conditions on tomato, potato, maize, capsicum, grape and apple, plus "another plant" and "not a leaf". Exported to ONNX and quantised to 8 bits (3.9 MB). It returns class scores and a 7 x 7 map of where it looked, and runs in the browser through ONNX Runtime Web.

## Data

| Source | Used for | Licence |
|---|---|---|
| [PlantVillage](https://github.com/spMohanty/PlantVillage-Dataset) | 27 classes, up to 300 training photos each | See the dataset page |
| [PlantDoc](https://github.com/pratikkayal/PlantDoc-Dataset) | Field photos, training split and test split | CC BY 4.0 |
| [ImageNet samples](https://github.com/EliSchwartz/imagenet-sample-images) | "Not a leaf" | See the repository |

PlantVillage has several photos of the same leaf, so its split keeps each identified leaf on one side only.

## Results of the shipped 8-bit file

| Test | Photos | Correct |
|---|---|---|
| Lab photos, crop known | 2,079 | 96.7% |
| **Field photos, crop known** | 177 | **74.0%** |
| Field photos, crop unknown, all classes | 236 | 69.5% (94.1% in the top three) |

The app asks for the crop first, so the second row is the one that matters, and it is the figure shown to the farmer. By crop, on field photos: grape 100%, capsicum 94%, apple 79%, tomato 68%, potato 62%, maize 54%. These are small samples (16 to 69 photos each), measured before quantisation.

The confidence shown is temperature-scaled. On the field photos, answers above 80% were right 89% of the time, 50 to 80% were right 69%, and below 50% were right 44%. The app's wording (very likely, likely, not sure) follows those bands, and a weak "healthy" is never shown as healthy.

If less than 15% of the score lands on the chosen crop, the app says the leaf does not look like that crop. That caught 93% of wrong-crop pairings and wrongly questioned 3% of correct ones.

## Limits

- No rice, wheat, cotton or pulses. The app uses its signs list for those.
- Chilli uses the capsicum classes.
- Spider mites on tomato had almost no field photos.

## Rebuild

Clone the three datasets to the paths at the top of `data.py`, then `pip install torch torchvision onnx onnxruntime opencv-python-headless efficientnet_lite_pytorch efficientnet_lite0_pytorch_model` and run `data.py`, `train.py 5` and `export.py`. About 45 minutes on two CPU cores.

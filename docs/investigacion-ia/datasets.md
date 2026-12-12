# Datasets y proyectos open source: clasificacion de residuos y tipo de plastico

Fecha de la investigacion: 2026-12-11. Estado de verificacion: "verificado" = leido en la fuente durante esta investigacion; "no verificado" = viene de un buscador o de un espejo, o no pudo leerse.

## Recomendacion corta

1. **Primero probar EcoSnap en el navegador** (proyecto ya entrenado, pesos TF.js en el repo, MIT). Si carga y sus clases coinciden con las nuestras (PET 1 ... otros 7), es la via mas corta. Riesgo: las clases y la precision no estan confirmadas.
2. **Plan B: fine-tune corto con PlasticWaste-DB** (Mendeley, CC BY 4.0, 2.229 imagenes, 6 resinas) sobre MobileNetV2 en Colab, exportado a TF.js.
3. Descartar el modelo de Hugging Face de Vansh180 para el navegador: pesa 350 MB.

## 1. Modelo ya entrenado con pesos publicos (destacado)

| Modelo | Clases | Licencia | Tamano | Verificacion |
|---|---|---|---|---|
| **EcoSnap** (`alyssaxuu/ecosnap`, GitHub, 279 estrellas) | Resinas; el README dice "7 different resin codes" (nombres no confirmados) | MIT (verificado) | Pesos en `ml/models/efficient_net/10/predict/`: `model.json` + 6 shards `group1-shard1of6.bin`..`shard6of6` (verificado). Tamano total: no verificado | Arquitectura EfficientNetV2B0 con transfer learning; sin precision declarada en el README. Datos: Kaggle `piaoya/plastic-recycling-codes` + fotos propias (no verificado en Kaggle) |
| `Vansh180/plastic-waste-classifier` (Hugging Face) | HDPE, LDPE, Other, PET, PP, PS | Apache-2.0 (verificado) | **350 MB** `.pt` (PyTorch), ConvNeXt-Base ~88M parametros: **no apto para navegador** | Accuracy 92,02% en su propio test set (5-view TTA, verificado). Dataset de entrenamiento no nombrado |

Lectura: EcoSnap es el unico modelo que encontre con pesos web-ready y licencia permisiva. Sus clases y su tamano hay que confirmarlos abriendo `ml/seven_plastics/` (no leido) o la app del repo.

## 2. Datasets (hasta 8)

| # | Dataset | URL | Clases (separa resina?) | Imagenes | Licencia | Tipo de fotos |
|---|---|---|---|---|---|---|
| 1 | **PlasticWaste-DB** (Mendeley, DOI 10.17632/tvfx5dspf3.1) | https://data.mendeley.com/datasets/tvfx5dspf3/1 | **Si**: Code 1 PET 500, Code 2 HDPE 322, Code 3 PVC 168, Code 4 LDPE 440, Code 5 PP 327, Code 6 PS 472 (verificado; sin clase "otros") | **2.229** (verificado) | **CC BY 4.0** (verificado) | Fotografias de objetos reales; cada imagen con bounding box. Captura no descrita (no verificado si hay fondo limpio) |
| 2 | **WaDaBa** (Bobulski & Piatkowski 2018; citado en arXiv 2011.07747) | https://arxiv.org/abs/2011.07747 (paper; sin URL de descarga verificada) | **Si**: PET 2200, PE-HD 600, PP 640, PS 520, Other 40 (verificado en el paper) | 4.000 (verificado) | No declarada en el paper (no verificado) | Residuos domesticos recogidos durante cuatro meses; no verificado el fondo |
| 3 | **Plastic Code** (SWU Deep Learning, Roboflow Universe) | https://universe.roboflow.com/swu-deep-learning-project/plastic-code | Si: PET, HDPE, PVC, LDPE, PP, PS, Other (solo buscador) | no verificado | no verificada | no verificado |
| 4 | **Plastic Recyclable HDPE** (nararit, Roboflow) | https://universe.roboflow.com/nararit/plastic-recyclable-hdpe | PET, HDPE, OTHER (solo buscador) | no verificado | CC BY 4.0 (solo buscador) | no verificado |
| 5 | **Plastic Recycling Codes** (Kaggle, `piaoya`) | https://www.kaggle.com/datasets/piaoya/plastic-recycling-codes | Fuente de EcoSnap; la pagina no renderizo en la lectura | no verificado | no verificada | no verificado |
| 6 | **TrashNet** (garythung/trashnet) | https://github.com/garythung/trashnet | **No**: glass, paper, cardboard, **plastic** (sin resina), metal, trash | 2.527 (fork citado; verificado en su README) | MIT (verificado) | Fondo limpio, objeto unico (conocido de la literatura; no releido en esta sesion) |
| 7 | **Drinking Waste Classification** (Kaggle `arkadiyhacks`; espejo en Dataset Ninja https://datasetninja.com/drinking-waste) | https://www.kaggle.com/datasets/arkadiyhacks/drinking-waste-classification | Clases de material de bebidas; **no resina** (no verificado) | 4.816 o 4.832 segun la fuente (no verificado en Kaggle) | CC0 1.0 segun espejo (no verificado en Kaggle) | Entorno real, no verificado |
| 8 | **TACO** (Trash Annotations in Context) | https://tacodataset.org / https://github.com/pedropro/TACO | **No** resinas: taxonomia de basura en general | ~1.500 en el paper 2020; crece (no verificado el total actual) | Ambigua: codigo MIT, imagenes con licencia "libre" sin nombre; Roboflow dice CC BY 4.0 (no verificado) | Basura en el entorno real (Flickr) |

Notas de datasets:
- Para resina, solo **PlasticWaste-DB** (verificado) y **WaDaBa** (verificado en paper) traen clases PET/HDPE/PP/PS. PlasticWaste-DB es el unico con licencia clara y conteos verificados.
- Los datasets de Roboflow Universe tienen clases y licencias sin verificar; no los usaria sin revisar cada pagina.
- No encontre datasets de resina en Kaggle con datos verificados.

## 3. Proyectos de GitHub (hasta 5)

Solo encontre uno con evidencia verificada:

| Proyecto | URL | Estrellas | Modelo | Clases | Pesos descargables | Browser |
|---|---|---|---|---|---|---|
| **EcoSnap** | https://github.com/alyssaxuu/ecosnap | 279 (verificado) | EfficientNetV2B0 -> TF.js | 7 resinas (segun README; nombres no verificados) | **Si**, en el repo (`ml/models/.../predict`) | **Si**: TF.js en el front |

No verifique otros proyectos de GitHub con TF.js/ONNX para residuos plasticos. Quedan como busqueda pendiente.

## 4. Viabilidad de fine-tune en Colab gratis (menos de 1 hora)

Viable, y bajo riesgo si se hace con el dataset PlasticWaste-DB. Pasos minimos:

1. Descargar el zip de Mendeley (CC BY 4.0). Usar las carpetas `Code N/images/` como clases; ignorar las etiquetas de bounding box o recortar el objeto (no verificado cual rinde mejor).
2. Colab con GPU T4, Keras con `MobileNetV2` (alpha 1.0) preentrenado en ImageNet, entrada 224x224, cabeza de 6 clases, aumentos basicos. Split 80/20 estratificado.
3. Entrenamiento: 10 a 20 epocas. Estimado <15 min con 2.229 imagenes (estimado, no medido).
4. Exportar a TF.js con `tensorflowjs_converter` (paquete `tensorflowjs`), con cuantizacion uint8 para reducir peso. Tamano esperado de pocos MB (estimado).
5. Cargar en Next.js con `@tensorflow/tfjs` o `@huggingface/transformers` (dependencia a aprobar: hoy no esta en la lista del AGENTS.md).

Veredicto: **vale la pena solo como plan B** si EcoSnap no carga o sus clases no coinciden. Con 2.229 imagenes y 6 clases, la precision sobre fotos reales de Cartagena es desconocida; la validacion debe hacerse con fotos propias antes de mostrarla. Ademas, las clases "Otros 7" no estan en PlasticWaste-DB, asi que hay que mapearlas aparte.

## 5. Limitacion honesta

- Con foto RGB no se distingue la resina de forma fiable: PET, PP y HDPE se parecen en color, brillo y forma. El modelo aprende forma y tipo de objeto mas que la resina.
- Las cifras de los papers (p. ej. 92% en Vansh180, 98% en YOLO sobre WaDaBa) son de conjuntos curados; no son esperables en fotos de campo.
- La UI debe tratar la sugerencia como orientativa, pedir confirmacion del usuario y permitir "otros 7" siempre.

## Fuentes consultadas

- https://github.com/alyssaxuu/ecosnap (leido) ; https://github.com/alyssaxuu/ecosnap/tree/main/ml (leido)
- https://huggingface.co/Vansh180/plastic-waste-classifier (leido)
- https://data.mendeley.com/datasets/tvfx5dspf3/1 (leido)
- https://arxiv.org/abs/2011.07747 (leido; HTML parcialmente)
- https://github.com/garythung/trashnet (metadatos y README vía buscador)
- https://www.kaggle.com/datasets/piaoya/plastic-recycling-codes (no renderizo)
- https://datasetninja.com/drinking-waste (buscador)
- https://github.com/pedropro/TACO (buscador)

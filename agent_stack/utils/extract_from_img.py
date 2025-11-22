from PIL import Image
import io

def read_image(file_storage):
    img_bytes = file_storage.read()
    img = Image.open(io.BytesIO(img_bytes))
    return img
from flask import Flask, request, jsonify, render_template
from flask_cors import CORS 
from google import genai
from google.genai import types
from dotenv import load_dotenv
import os 
from utils.extract_from_img import read_image


app = Flask(__name__)
CORS(app)

load_dotenv()
client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
chat = client.chats.create(model="gemini-2.5-flash")

@app.route("/")
def home():
    return render_template("index.html")

@app.route('/upload_invoice', methods=['POST'])
def upload_invoice():
    """
    Receives an invoice image and returns extracted JSON data
    """
    try:
        # Expected file field name: invoice_image
        if 'invoice_image' not in request.files:
            return jsonify({"error": "Missing file field: invoice_image"}), 400

        image_file = request.files['invoice_image']
        img_part = read_image(image_file)

        json_structure = """
{
  "receipt_header": {
    "vendor_name": "<string>",
    "vendor_id": "<uuid>",
    "invoice_reference": "<string>",
    "receipt_date": "<iso8601_date_string>",
    "target_warehouse_id": "<uuid>",
    "default_location_id": "<uuid>"
  },
  "line_items": [
    {
      "sku": "<string>",
      "product_name": "<string>",
      "product_id": "<uuid | null>",
      "quantity": <number>,
      "uom": "<string>",
      "unit_price": <number>,
      "currency": "<string>",
      "category_name": "<string>",
      "batch_info": {
        "lot_number": "<string>",
        "expiry_date": "<date_string>"
      }
    }
  ],
  "meta": {
    "created_by_user_id": "<uuid>",
    "notes": "<string>"
  }
}
        """

        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=[
                f"From the uploaded image, extract invoice information and output ONLY valid JSON in this format: {json_structure}",
                img_part
            ],
        )

        # Gemini output is usually inside response.text
        raw_output = response.text.strip()

        # Try turning it into JSON
        import json
        try:
            result_json = json.loads(raw_output)
        except json.JSONDecodeError:
            # If the model added extra text, try cleaning it up
            raw_output = raw_output.strip("```json").strip("```").strip()
            result_json = json.loads(raw_output)

        return jsonify(result_json), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__' :
    app.run(host="0.0.0.0", port=6000, debug=True)  

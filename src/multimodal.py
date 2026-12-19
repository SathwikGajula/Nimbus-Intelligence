import os
import base64
import mimetypes
from pathlib import Path

from dotenv import load_dotenv
from groq import Groq

from config import ENV_FILE, VISION_MODEL

# Load environment variables
load_dotenv(ENV_FILE)


def encode_image(image_path: Path) -> str:
    """Convert a local image into a Base64 string."""

    if not image_path.exists():
        raise FileNotFoundError(f"Image not found: {image_path}")

    mime_type, _ = mimetypes.guess_type(str(image_path))

    if mime_type is None or not mime_type.startswith("image/"):
        raise ValueError(f"Unsupported image type: {image_path}")

    with image_path.open("rb") as image_file:
        encoded_image = base64.b64encode(
            image_file.read()
        ).decode("utf-8")

    return f"data:{mime_type};base64,{encoded_image}"


def describe_image(image_path: Path) -> str:
    """Use Groq vision model to describe an image."""

    api_key = os.getenv("GROQ_API_KEY")

    if not api_key:
        raise ValueError("GROQ_API_KEY is missing from your .env file.")

    client = Groq(api_key=api_key)

    image_url = encode_image(image_path)

    response = client.chat.completions.create(
        model=VISION_MODEL,
        messages=[
            {
                "role": "user",
                "content": [
                    {
                        "type": "text",
                        "text": (
                            "Analyze this HR leave chart for Nimbus Tech. "
                            "Extract the chart title, months, numerical "
                            "values, highest and lowest months. "
                            "Return a clear, factual text description. "
                            "Do not invent values that are not visible."
                        ),
                    },
                    {
                        "type": "image_url",
                        "image_url": {
                            "url": image_url
                        },
                    },
                ],
            }
        ],
        temperature=0.2,
        max_completion_tokens=1024,
    )

    description = response.choices[0].message.content

    if not description:
        raise ValueError("The vision model returned an empty description.")

    return description

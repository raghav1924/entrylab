from typing import List
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="EntryLab Preset API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class EntryPreset(BaseModel):
    id: str = Field(..., min_length=1)
    name: str = Field(..., min_length=1)
    kind: str = Field(..., pattern="^(dialog|accordion|toast|drawer)$")
    durationMs: int = Field(..., ge=0, le=5000)
    exitDurationMs: int = Field(..., ge=0, le=5000)
    easing: str
    allowDiscrete: bool = True
    startingStyle: bool = True
    interpolateSize: bool = True
    calcSizeOffsetPx: int = 0
    startScale: float = 0.94
    startTranslateY: int = 10
    startBlurPx: int = 4


PRESETS: List[EntryPreset] = [
    EntryPreset(
        id="popover-dialog-spring",
        name="Crisp Modal Dialog",
        kind="dialog",
        durationMs=320,
        exitDurationMs=220,
        easing="cubic-bezier(0.16, 1, 0.3, 1)",
        allowDiscrete=True,
        startingStyle=True,
        interpolateSize=True,
        calcSizeOffsetPx=0,
        startScale=0.94,
        startTranslateY=10,
        startBlurPx=4,
    ),
    EntryPreset(
        id="accordion-auto-height",
        name="Auto-Height Accordion",
        kind="accordion",
        durationMs=340,
        exitDurationMs=260,
        easing="cubic-bezier(0.16, 1, 0.3, 1)",
        allowDiscrete=True,
        startingStyle=True,
        interpolateSize=True,
        calcSizeOffsetPx=12,
        startScale=1.0,
        startTranslateY=0,
        startBlurPx=0,
    ),
]


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "entrylab-api", "presets": len(PRESETS)}


@app.get("/api/presets", response_model=List[EntryPreset])
def list_presets():
    return PRESETS


@app.post("/api/presets", response_model=EntryPreset, status_code=201)
def create_preset(preset: EntryPreset):
    PRESETS.insert(0, preset)
    return preset


@app.delete("/api/presets/{preset_id}")
def delete_preset(preset_id: str):
    for idx, item in enumerate(PRESETS):
        if item.id == preset_id:
            PRESETS.pop(idx)
            return {"deleted": preset_id}
    raise HTTPException(status_code=404, detail="Preset not found")

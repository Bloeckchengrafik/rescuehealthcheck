# RescueHealthCheck: hackathon architecture

This diagram separates the current historical-data mockup from the proposed decision-support workflow. The application is a demonstration, not an operational response system.

```mermaid
flowchart LR
  subgraph Inputs["Inputs"]
    EMS["Copernicus EMS\nEMSR773 Valencia delineation"]
    GEO["Geographic context\narea of interest and basemap"]
    POP["Population data\nfuture integration"]
    ORG["Organisation-managed\nHelp Points and capacities"]
  end
  subgraph Assessment["Proposed assessment workflow"]
    INGEST["Ingest and record\nsource and provenance"]
    EVENT["Human-reviewed\ncrisis event"]
    SCENARIO["Population displacement\nscenarios and assumptions"]
    NEEDS["Derive indicative needs\nand compare service capacity"]
    REVIEW["Organisation reviews\nuncertainty and potential gaps"]
    INGEST --> EVENT --> SCENARIO --> NEEDS --> REVIEW
  end
  EMS --> INGEST
  GEO --> INGEST
  POP -.-> SCENARIO
  ORG -.-> NEEDS
  REVIEW --> OPS["Organisation dashboard\nplanning and decisions"]
  ORG -.-> APPROVE["Organisation approves\npublic details"]
  APPROVE -.-> PUBLIC["Public service information\nno individual tracking"]
```

The Valencia dashboard uses the 31 October Copernicus EMSR773 AOI 01 delineation. It shows both observed floodwater and flood traces. Area totals describe the complete AOI and come from the product map.

The 72-hour planning scenario interpolates preset displacement counts and corridors and compares projected shelter and medical demand with scenario capacity. Copernicus provides the flood observations. Scenario fixtures provide the movement and Help Point figures.

The browser loads simplified GeoJSON from `frontend/public/flood-data/valencia`. Regenerate those files by passing the directory containing the EMSR773 delineation archive to `python frontend/scripts/import-valencia.py`. The dashboard uses OpenFreeMap when available. The local data layers and place labels can render without a basemap connection.

export const tokens = {
  "color": {
    "ink": "#0a2230",
    "ink2": "#123140",
    "lime": "#82d82f",
    "limeShadow": "#4f9a12",
    "orange": "#ff6a2b",
    "paper": "#f3f5f5",
    "text": "#10222b",
    "mute": "#7a8c94",
    "line": "#dfe6e8",
    "bubbleIncoming": "#e5eaea",
    "teal": "#2d9d86",
    "white": "#ffffff",
    "onlineDot": "#3fc26b"
  },
  "dark": {
    "paper": "#0f1c25",
    "surface": "#14242e",
    "text": "#e9f1f4",
    "mute": "#8fa2ad",
    "line": "#223641",
    "bubbleIncoming": "#1b2c37",
    "bubbleOutgoing": "#1f3d2b",
    "systemChip": "#1d3322"
  },
  "themes": {
    "friendlyHours": {
      "ink": "#0a2230",
      "accent": "#82d82f",
      "default": true
    },
    "mintGlass": {
      "ink": "#14453f",
      "accent": "#3fc26b"
    },
    "trivelle": {
      "ink": "#0f4fb8",
      "accent": "#ffffff"
    }
  },
  "roles": {
    "headerBackground": "ink",
    "contentSurface": "paper",
    "primaryAction": "accent, once per screen",
    "danger": "orange",
    "outgoingBubble": "ink (light mode), bubbleOutgoing (dark)",
    "readTick": "accent",
    "onlineDot": "onlineDot"
  },
  "typography": {
    "family": "Sora, system-ui",
    "scalePx": {
      "display": 32,
      "title": 26,
      "heading": 18,
      "rowTitle": 15,
      "body": 14,
      "secondary": 13,
      "caption": 11,
      "micro": 10
    },
    "weights": {
      "regular": 400,
      "semibold": 600,
      "bold": 800
    },
    "headingTracking": "-0.02em"
  },
  "spacingPx": [
    4,
    8,
    12,
    16,
    24,
    32
  ],
  "radiusPx": {
    "sm": 12,
    "md": 18,
    "lg": 30,
    "pill": 999,
    "bubbleTail": 6
  },
  "elevation": {
    "card": "0 8px 24px rgba(40,100,100,.12)",
    "button": "0 4px 0 {limeShadow}",
    "fab": "0 5px 0 {limeShadow}"
  },
  "motion": {
    "tapMs": 120,
    "tapScale": 0.96,
    "sheetMs": 260,
    "sheetEase": "cubic-bezier(.2,.8,.2,1)",
    "screenPushMs": 260,
    "screenTabMs": 180,
    "skeletonMs": 1300,
    "messagePopMs": 220,
    "reducedMotion": "disable all animation"
  },
  "targetPx": {
    "min": 44,
    "comfortable": 48,
    "fab": 56,
    "gap": 8
  },
  "layout": {
    "phoneBaseline": "390x844",
    "statusBar": 34,
    "bottomNav": {
      "height": 64,
      "margin": 12
    },
    "web": {
      "breakpoints": {
        "threeColumn": 1100,
        "oneColumn": 760
      },
      "railWidth": 76,
      "listWidth": 340,
      "infoWidth": 300
    }
  },
  "accessibility": [
    "contrast >= 4.5:1",
    "every icon button has a label",
    "text scales with system size",
    "honour reduced motion",
    "never colour alone",
    "44px minimum targets"
  ]
} as const;

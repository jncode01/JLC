/* Tweaks app — applies live tweaks to the vanilla page via :root vars/attrs */
const JLC_DEFAULTS = /*EDITMODE-BEGIN*/{
  "palette": "parchment",
  "motion": "lively",
  "grain": true
}/*EDITMODE-END*/;

function JLCTweaks() {
  const [t, setTweak] = useTweaks(JLC_DEFAULTS);
  const root = document.documentElement;

  React.useEffect(() => { root.setAttribute("data-palette", t.palette); }, [t.palette]);
  React.useEffect(() => { root.setAttribute("data-motion", t.motion); }, [t.motion]);
  React.useEffect(() => {
    if (t.grain) root.style.removeProperty("--grain-opacity");
    else root.style.setProperty("--grain-opacity", "0");
  }, [t.grain]);

  return (
    <TweaksPanel title="Tweaks">
      <TweakSection label="Palette" />
      <TweakRadio label="Theme" value={t.palette}
        options={[{value:"parchment",label:"Parchment"},{value:"cellar",label:"Cellar"},{value:"jade",label:"Jade"}]}
        onChange={(v) => setTweak("palette", v)} />
      <TweakSection label="Motion" />
      <TweakRadio label="Intensity" value={t.motion}
        options={[{value:"subtle",label:"Subtle"},{value:"lively",label:"Lively"},{value:"cinematic",label:"Cinematic"}]}
        onChange={(v) => setTweak("motion", v)} />
      <TweakSection label="Texture" />
      <TweakToggle label="Paper grain" value={t.grain} onChange={(v) => setTweak("grain", v)} />
    </TweaksPanel>
  );
}

ReactDOM.createRoot(document.getElementById("tweaks-root")).render(<JLCTweaks />);

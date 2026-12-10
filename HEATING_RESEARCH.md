# Řízení vytápění — co měřit, co počítat a kam nástroj směřovat

Podklad pro další vývoj strategie topení v Room Card (navazuje na
[`HEATING_STRATEGY_PLAN.md`](HEATING_STRATEGY_PLAN.md)). Sepsáno 29. 11. 2026 z průzkumu literatury,
existujících projektů a autorových reálných dat (přízemní byt, podlahové topení, elektrokotel
Protherm Ray 9 K, VTherm, HDO/D57d, tepelné čerpadlo na TUV).

## 1. Shrnutí

1. **Všechno stojí na dvou fyzikálních číslech:** kolik tepla byt ztrácí na 1 K rozdílu teplot
   (**H**, W/K, z energetického podpisu) a kolik tepla podlaha předá na 1 K, o který je voda teplejší
   než místnost (**K**, W/K). Z nich plyne potřebná výstupní teplota pro jakoukoli venkovní teplotu
   a s předpovědí i dopředu. Obojí jde spočítat z dat, která už máme.
2. **Hlavní nález z dat:** spotřeba kotle s mrazem roste jen o ~1 kWh/den na 1 °C (≈ 40 W/K), ale
   má velkou **konstantní složku ≈ 26 kWh/den (≈ 1,1 kW)**, která na venkovní teplotě skoro nezávisí.
   U přízemního bytu s podlahovkou je nejpravděpodobnější vysvětlení **únik tepla dolů do
   nevytápěného suterénu** (podlaha topí strop sklepa). Ověřit termokamerou ze sklepa — pokud se
   potvrdí, je zateplení stropu suterénu nejlevnější úspora vůbec, s jakýmkoli zdrojem tepla.
3. **TPI/auto-TPI ve VTherm je jen regulátor místnosti**, ne model domu. Jeho naučený `coef_ext`
   ale fyzikálně znamená „kolik % výkonu okruhu potřebuje místnost na 1 K rozdílu“ — tedy poměr
   ztráty místnosti k výkonu jejího okruhu. Ložnice má 0,06 → při −2,5 °C venku potřebuje 147 %
   → strukturálně na doraz. Učení se zastaví, když je místnost na 100 % (VTherm to hlásí).
4. **Prediktivní řízení (MPC) s tarifem a předpovědí** přináší v reálných studiích jednotky až
   nízké desítky procent nákladů, s D57d (VT jen ~4 h/den) bude přínos malý. Velký přínos má až
   u tepelného čerpadla: plánovat podle COP (topit, když je venku tepleji) a držet nízkou výstupní
   teplotu.
5. **Tepelné čerpadlo:** z dat vyjde velikost (≈ 2,5–3,5 kW při −12 °C) a SCOP (~3,5 při výstupu
   33–40 °C). Pro řízení z HA je nejlepší jednotka s lokálním rozhraním (Panasonic + HeishaMon,
   Vaillant/Protherm + ebusd). Nástroj má umět rozhodnutí o koupi spočítat z vlastních dat.

## 2. Data — co máme a co doplnit

| Veličina | Zdroj dnes | Kvalita / poznámka |
|---|---|---|
| Energie kotle (kWh) | `sensor.breaker_meter_kotel_energy_consumed`, dlouhodobé statistiky | ✅ u elektrokotle = dodané teplo 1 : 1 (to je výhoda — přímé měření tepla) |
| Venkovní teplota | OpenWeatherMap (model, ne čidlo) | ⚠️ doplnit vlastní čidlo na severní stěně (chyby OWM přímo kazí H) |
| Teplota místností | čidla H&T Gen3 + EMA ve VTherm | ✅ |
| Výkon místností | VTherm `power_percent` (podíl času) | ✅ jen podíl času, ne W |
| Povolený čas | `select.central_mode` (HDO, vaření, přetížení) | ✅ |
| Výstupní teplota | ruční helper | ⚠️ doplnit čidla na trubky (níže) |
| Průtoky | ruční helpery (rotametry do ~3 l/min) | ⚠️ závisí na tom, které hlavice jsou otevřené |
| Předpověď | `weather.weather_google` (denní) | ✅; pro solární zisky přidat hodinovou předpověď ozáření (např. Open-Meteo) |
| **Teplota suterénu pod bytem** | — | ➕ jedno levné čidlo; nutné pro model přízemního bytu |
| **Přívod a zpátečka na rozdělovači** | — | ➕ 2 čidla DS18B20 na trubky (ESPHome nebo Shelly Add-on): skutečná výstupní teplota (nahradí ruční helper), ΔT, odhad K |

Levné doplnění (řádově stovky Kč): čidlo v suterénu, čidlo venku, dvě DS18B20 na trubky.

## 3. Ověřené modely a výpočty

### 3.1 Energetický podpis (change-point regrese)
- **Co:** denní spotřeba proti průměrné venkovní teplotě; přímka s bodem zlomu. Standardní metoda
  (PRISM, ASHRAE inverse modeling, „energy signature“): tři parametry — spotřeba nezávislá na
  počasí, sklon (= měrná ztráta) a teplota zlomu.
- **Vzorec:** `E_den = E0 + 24 · H · max(0, T_zlom − T_venku)`; H = sklon v W/K.
- **Úskalí:** dny s dynamikou (nabíjení betonu), změny nastavení a chybějící čas topení (HDO,
  bezpečnostní režim VTherm) ho zkreslují. Okno 30 dní, robustní fit (Theil–Sen), vynechávání
  „divných“ dnů — to už karta dělá (beta.4).
- **Autorova data (31 dní do 29. 11.):** `E ≈ 47,7 − 0,97 · T_venku` kWh/den → sklon ≈ 40 W/K,
  zlom vychází absurdně vysoko (~49 °C) = velká konstantní složka (viz 3.2). Dny 28.–29. 11.
  (59 a ~56 kWh) jsou po opravě bezpečnostního režimu VTherm — starší dny byly uměle omezené.

### 3.2 Přízemní byt: dvě cesty úniku tepla
- **Model:** `P = H_e · (T_in − T_venku) + H_g · (T_in − T_sklep)` — ven přes obálku a dolů do
  suterénu, jehož teplota se mění pomalu (proto vypadá jako konstanta).
- **Podlahovka to zhoršuje:** deska má 25–30 °C, takže tok dolů je úměrný (T_deska − T_sklep), ne
  (T_místnost − T_sklep).
- **Co z toho plyne:** konstantních ~1,1 kW odpovídá např. 60 m² stropu sklepa s U ≈ 1 W/m²K při
  rozdílu ~19 K. Ověření: termokamera na strop suterénu pod bytem vs. pod sousedem; čidlo
  teploty v suterénu. S čidlem jde H_g spočítat regresí se dvěma proměnnými.

### 3.3 Výkon podlahy a potřebná výstupní teplota
- **Podlaha:** `q = α · (θ_podlaha − θ_místnost)`, α ≈ 11,1 W/m²K (Danfoss, EN 1264);
  max. povrch ~29 °C v pobytové zóně.
- **Systémově:** `P = K · (T_voda,stř − T_in)`, `T_voda,stř = T_výstup − ΔT/2`.
- **Potřebná výstupní teplota:**
  `T_výstup = T_in + (P_potřeba / K) · (24 / h_povoleno) + ΔT/2`,
  kde `P_potřeba` z podpisu pro průměr předpovědi na příštích 24 h (beton reaguje s hodinovým zpožděním — odhad 6–12 h, upřesní fit v 3.4) a
  `h_povoleno` = hodin, kdy smí topit.
- **Autorova data:** při 0 °C ~1,9 kW, střední voda ~32,5 °C → K ≈ 220–280 W/K (zpřesní čidla na
  trubkách). Vychází: +5 °C → ~33 °C, 0 °C → ~35 °C (souhlasí s dneškem), −7 °C → ~38 °C,
  −12 °C → ~40 °C. Ložnice jako úzké hrdlo chce o ~1 °C víc.

### 3.4 Dynamický model (RC, „šedá skříňka“)
- **Co:** 2 stavy — teplota vzduchu a teplota desky — s odpory a kapacitami (2R2C). Nejpoužívanější
  struktura pro data z chytrých termostatů; parametry se fitují z historie.
- **Proč:** časová konstanta desky říká, jak dlouhou pauzu (VT, vaření, přetížení) byt unese a kdy
  začít předtápět před mrazem.
- **Data:** dánská studie (podlahovka + TČ) fitovala tentýž 2stavový model z 10–35 dní dat a
  přefitovávala během sezóny.
- **Pro kartu:** fit z 5min historie místností, výkonu a venkovní teploty (recorder drží 10 dní —
  stačí). Jednoduchá verze: exponenciální chladnutí v pauzách HDO → časová konstanta τ.

### 3.5 TPI a auto-TPI ve VTherm
- **TPI:** `on% = coef_int · (T_cíl − T_in) + coef_ext · (T_cíl − T_venku)`, ořez 0–100 %.
- **Fyzika:** v ustáleném stavu `on% ≈ coef_ext · (T_cíl − T_venku)` → `coef_ext ≈ H_místnosti /
  P_okruhu`. Je to tedy per-místnost energetický podpis zdarma.
- **Auto-TPI** se učí po sezeních (~48 h, ≥ 50 cyklů na koeficient), Kint při náběhu, Kext u cíle;
  cykly na 0 % a 100 % ignoruje — při saturaci se nic nenaučí. Doporučení výrobce: nespouštět učení,
  když jsou topidla trvale na 100 %.
- **Autorův stav (29. 11.):** ložnice `coef_ext` 0,06 (zatím výchozí, `power_out_of_range` na 100 %),
  obývák 0,023. Ložnice potřebuje ~2,6× víc výkonu na kelvin než obývák vzhledem k tomu, co jí okruh
  dá → přesně proto je úzké hrdlo.

### 3.6 Prediktivní řízení (MPC) s tarifem a předpovědí
- **Princip:** model (3.4) + předpověď počasí + ceny → optimalizace, kdy topit a s jakou teplotou
  vody, v mezích komfortu.
- **Výsledky v praxi:** 97denní experiment v obývaném domě s TČ a podlahovkou: úspora nákladů
  2–17 % podle komfortní úrovně (nejspolehlivější 2,3 %); ~66 % úspor z blokování TČ ve večerní
  špičce; komfort nedotčen. Belgická simulace: 2–18 % nákladů.
- **Hotový nástroj v HA:** EMHASS — lineární tepelný model a „thermal battery“ pro TČ s deskou
  a COP závislým na teplotě.
- **Pro autora:** s D57d (VT ~4 h) a elektrokotlem je přínos malý; smysl dává pro TČ (plánovat
  podle COP, předtápět v teplejších hodinách).

### 3.7 Účinnost tepelného čerpadla
- **Carnotův model:** `COP = η · (T_kond + 273) / (T_kond − T_výp)`, T_kond ≈ výstup + 2 K,
  T_výp ≈ venku − 6 K, η ≈ 0,45–0,55 (HeatpumpMonitor.org, 400+ měřených systémů).
- **Sezónně:** SPF klesá o ~0,10 na každý 1 °C průměrné výstupní teploty (30 °C ≈ 4,4; 35 °C ≈ 3,9;
  40 °C ≈ 3,4).
- **Autorova křivka (η = 0,5):** +5 °C/33 °C → COP ≈ 4,3; 0 °C/35 °C → 3,6; −7 °C/38 °C → 3,0;
  −12 °C/40 °C → 2,6.

### 3.8 Dimenzování TČ a ekonomika
- **Výpočtová teplota Praha:** −12 °C. Návrhový výkon `P = H_e · (22 + 12) + H_g · (22 − T_sklep)`
  → z dnešních dat ~2,5 kW (rozklad 40 W/K + 1,1 kW) až ~3,2 kW (celkových ~95 W/K × 34 K). Nejmenší jednotky; předimenzování vede k cyklování v mírném počasí
  (min. modulace vs. ~1,5 kW potřeby).
- **Roční spotřeba:** integrovat podpis přes typický rok (dennostupně Praha; sezóna 2025/26 měla
  224 topných dní, průměr 7,8 °C). Hrubý odhad z dnešního fitu ~7–9 MWh/sezónu elektřiny kotle —
  **ověřit proti vyúčtování**. TČ se SCOP ~3,5 → ~2–2,6 MWh.
- **Úspora:** `ΔMWh × cena NT`. Investici a dotace (NZÚ 2026: pro běžné domácnosti bezúročný úvěr)
  doplnit podle nabídek.

## 4. Návrh nástroje (fáze)

**A — beta.6 „fyzika místo odhadu“** (data už máme)
- Fit H_e (a H_g, až bude čidlo v suterénu) + K z denních statistik a výstupní teploty.
- Výhled počítá výstupní teplotu podle 3.3: průměr předpovědi na 24 h + skutečné povolené hodiny.
  Číslo hned, ne až po třech bodech křivky; body křivky ho pak jen zpřesňují.
- Denní „model vs. skutečnost“ — odchylka = něco se změnilo (otevřené okno, chyba čidla, únik).
- Per-místnost přehled z VTherm: `coef_ext`, zda je naučený, saturace → „která místnost je
  strukturálně poddimenzovaná“.
- Volitelně čidla na rozdělovači: skutečná výstupní teplota místo helperu, ΔT.

**B — dynamika desky**
- Odhad časové konstanty z pauz HDO; „kolik hodin pauzy byt unese při −7 °C“.
- Předtápění před mrazem a před delší pauzou; simulace „co kdyby“ (výstupní teplota, povolené hodiny).

**C — rozhodnutí o tepelném čerpadle**
- Z 1 sezóny dat: návrhový výkon, SCOP po hodinách (Carnot × η přes rozdělení venkovních teplot),
  roční náklady dnes vs. TČ, návratnost, kontrola min. modulace kandidátů vs. potřeba v mírných dnech.

**D — řízení TČ**
- Ekvitermní křivka nastavená z naučeného H a K, pomalá adaptivní korekce podle místností
  (stejný princip jako „adaptive weather compensation“ u HeishaMon).
- Zápis do TČ lokálně: Panasonic přes HeishaMon (entity křivky `z1_heat_curve_*`), Vaillant/Protherm
  přes ebusd. Volitelně plánování přes EMHASS (thermal battery).
- Hlavice místností spíš otevřené, regulace hlavně teplotou vody.

## 5. Co udělat hned (bez kódu)

1. Termokamera na strop suterénu pod bytem (a pro srovnání pod sousedem).
2. Čidlo teploty do suterénu, čidlo venku na sever, dvě DS18B20 na přívod/zpátečku rozdělovače.
3. Zvýšit kotel na 37–38 °C před mrazem 1.–2. 12. a zapsat do deníku.
4. Porovnat spotřebu kotle s vyúčtováním za loňskou sezónu (kalibrace odhadu roční spotřeby).

## Zdroje

- VTherm — TPI a auto-TPI: https://raw.githubusercontent.com/jmcollin78/versatile_thermostat/main/documentation/en/feature-autotpi.md ,
  technické: …/feature-autotpi-technical.md , algoritmy: …/algorithms.md
- Energetický podpis / change-point (PRISM): https://www.aceee.org/files/proceedings/2008/data/papers/2_522.pdf
- Grey-box RC modely: https://arxiv.org/pdf/2001.09141 (2R2C), https://arxiv.org/abs/2009.05889
- MPC s TČ a podlahovkou (Aalborg, 97 dní): https://vbn.aau.dk/files/694269377/1-s2.0-S0306261923007626-main.pdf
- MPC a tarify (Belgie, 2–18 %): https://core.ac.uk/download/77942082.pdf
- EMHASS tepelný model: https://emhass.readthedocs.io/en/latest/thermal_model.html
- HeatpumpMonitor.org — % Carnot: https://docs.openenergymonitor.org/heatpumpmonitor/prc_carnot.html ,
  nízká teplota = vysoký výkon: https://docs.openenergymonitor.org/heatpumpmonitor/low_temperature.html
- Výkon podlahy α = 11,1 W/m²K: https://assets.danfoss.com/documents/100650/AG000086464394en-010201.pdf
- Výpočtové teploty ČR: https://www.tzb-info.cz/tabulky-a-vypocty/25-venkovni-vypoctove-teploty-a-otopna-obdobi-dle-lokalit
- Dennostupně Praha: https://www.tzb-info.cz/tabulky-a-vypocty/103-vypocet-denostupnu
- HeishaMon: https://github.com/heishamon/HeishaMon , HA integrace: https://github.com/kamaradclimber/heishamon-homeassistant
- SAT (heating curve + PID v HA): https://github.com/Alexwijn/SAT

(function(){'use strict';
const words = {
  "Forecast demand": ["Dự báo nhu cầu", "Vraag voorspellen"],
  "Move the historical window and compare errors on identical target dates.": ["Dịch chuyển cửa sổ dữ liệu quá khứ và so sánh sai số trên cùng các ngày dự báo.", "Verschuif het historische venster en vergelijk fouten op dezelfde doeldatums."],
  "Data set": ["Bộ dữ liệu", "Gegevensset"],
  "Trend": ["Xu hướng", "Trend"],
  "Stable": ["Ổn định", "Stabiel"],
  "Seasonality": ["Tính mùa vụ", "Seizoenspatroon"],
  "Level shift": ["Thay đổi mức", "Niveauverschuiving"],
  "Exam · July": ["Đề thi · tháng 7", "Examen · juli"],
  "Exam · December": ["Đề thi · tháng 12", "Examen · december"],
  "My data": ["Dữ liệu của tôi", "Mijn gegevens"],
  "Demand: oldest → newest": ["Nhu cầu từ cũ → mới", "Vraag van oud → nieuw"],
  "SMA window (periods)": ["Cửa sổ SMA (kỳ)", "SMA-venster (perioden)"],
  "WMA weights: newest → oldest": ["Trọng số WMA từ mới → cũ", "WMA-gewichten van nieuw → oud"],
  "Level responsiveness α": ["Độ nhạy của mức α", "Reactie van het niveau α"],
  "Slope responsiveness β": ["Độ nhạy của độ dốc β", "Reactie van de helling β"],
  "Random seed": ["Hạt giống ngẫu nhiên", "Startwaarde toevalsreeks"],
  "Is a higher forecast more accurate? Why does a larger n make the forecast less responsive?": ["Dự báo cao hơn có chính xác hơn không? Vì sao tăng n làm dự báo phản ứng chậm hơn?", "Is een hogere voorspelling nauwkeuriger? Waarom reageert de voorspelling trager bij een grotere n?"],
  "Future observations are never used. MAE and RMSE use common dates after initialisation. Three observations cannot assess all methods.": ["Không sử dụng quan sát tương lai. MAE và RMSE được so sánh trên cùng các ngày sau khởi tạo. Ba quan sát không đủ đánh giá mọi phương pháp.", "Toekomstige waarnemingen worden nooit gebruikt. MAE en RMSE worden na initialisatie op dezelfde datums vergeleken. Drie waarnemingen volstaan niet om alle methoden te beoordelen."],
  "Trend and seasonality": ["Xu hướng và mùa vụ", "Trend en seizoenspatroon"],
  "Turn observations into a slope or four seasonal indices.": ["Dùng số liệu quan sát để tính độ dốc hoặc bốn chỉ số mùa vụ.", "Bereken een helling of vier seizoensindices uit waarnemingen."],
  "Method": ["Phương pháp", "Methode"],
  "Trend line": ["Đường xu hướng", "Trendlijn"],
  "Quarterly indices": ["Chỉ số theo quý", "Kwartaalindices"],
  "Time series": ["Chuỗi thời gian", "Tijdreeks"],
  "Quarters: year 1, year 2…": ["Các quý của năm 1, năm 2…", "Kwartalen van jaar 1, jaar 2…"],
  "Annual forecast (units)": ["Dự báo năm (đơn vị)", "Jaarprognose (eenheden)"],
  "Must seasonal indices change when the annual forecast changes?": ["Khi dự báo năm thay đổi, các chỉ số mùa vụ có nhất thiết thay đổi không?", "Moeten seizoensindices veranderen als de jaarprognose verandert?"],
  "R² measures historical fit, not future accuracy or causality. Seasonal indices allocate an independently supplied annual total.": ["R² đo mức khớp dữ liệu quá khứ, không đo độ chính xác tương lai hay quan hệ nhân quả. Các chỉ số mùa vụ phân bổ tổng năm được cung cấp riêng.", "R² meet de historische passing en zegt niets over toekomstige nauwkeurigheid of causaliteit. Seizoensindices verdelen een afzonderlijk opgegeven jaartotaal."],
  "Economic quantity · EOQ / EPQ": ["Lượng kinh tế · EOQ / EPQ", "Economische hoeveelheid · EOQ / EPQ"],
  "See the trade-off between frequent orders and high average stock.": ["Xem sự đánh đổi giữa đặt hàng thường xuyên và tồn kho trung bình cao.", "Bekijk de afweging tussen vaak bestellen en een hoge gemiddelde voorraad."],
  "Model": ["Mô hình", "Model"],
  "EOQ: instantaneous receipt": ["EOQ · nhận hàng tức thời", "EOQ · onmiddellijke ontvangst"],
  "EPQ: gradual production": ["EPQ · sản xuất dần", "EPQ · geleidelijke productie"],
  "Demand D (units/year)": ["Nhu cầu D (đơn vị/năm)", "Vraag D (eenheden/jaar)"],
  "Ordering K (€/order)": ["Chi phí đặt hàng K (€/đơn)", "Bestelkosten K (€/bestelling)"],
  "Holding h (€/unit/year)": ["Lưu kho h (€/đơn vị/năm)", "Voorraadkosten h (€/eenheid/jaar)"],
  "Pack multiple (units)": ["Bội số đóng gói (đơn vị)", "Verpakkingsveelvoud (eenheden)"],
  "EPQ production p (units/day)": ["Tốc độ sản xuất EPQ p (đơn vị/ngày)", "EPQ-productie p (eenheden/dag)"],
  "Working days per year": ["Ngày làm việc mỗi năm", "Werkdagen per jaar"],
  "Does doubling D double Q*? Compare the costs of the neighbouring feasible batches.": ["Tăng D gấp đôi có làm Q* tăng gấp đôi không? So sánh chi phí của hai cỡ lô khả thi lân cận.", "Verdubbelt Q* als D verdubbelt? Vergelijk de kosten van de twee aangrenzende haalbare partijen."],
  "Deterministic demand and constant costs. The selected batch minimises cost among neighbouring pack multiples. EPQ requires p > d with consistent time units.": ["Nhu cầu tất định, chi phí không đổi. Lô chọn có chi phí thấp nhất trong các bội số đóng gói lân cận. EPQ yêu cầu p > d và cùng đơn vị thời gian.", "Deterministische vraag en constante kosten. De gekozen partij kost het minst van de nabije verpakkingsveelvouden. EPQ vereist p > d met gelijke tijdseenheden."],
  "Safety stock and service": ["Tồn kho an toàn và mức phục vụ", "Veiligheidsvoorraad en service"],
  "Simulate 12,000 lead-time periods to understand σ√L and the reorder threshold.": ["Mô phỏng 12.000 khoảng thời gian giao hàng để hiểu σ√L và ngưỡng đặt hàng lại.", "Simuleer 12.000 levertijden om σ√L en het bestelpunt te begrijpen."],
  "Assumptions": ["Giả định", "Aannames"],
  "Independent days, fixed lead": ["Các ngày độc lập, thời gian giao cố định", "Onafhankelijke dagen, vaste levertijd"],
  "AR(1) correlated days": ["Các ngày tương quan AR(1)", "AR(1)-gecorreleerde dagen"],
  "Random integer lead": ["Thời gian giao ngẫu nhiên nguyên ngày", "Willekeurig geheel aantal leverdagen"],
  "Mean μ (units/day)": ["Trung bình μ (đơn vị/ngày)", "Gemiddelde μ (eenheden/dag)"],
  "Standard deviation σ (units/day)": ["Độ lệch chuẩn σ (đơn vị/ngày)", "Standaardafwijking σ (eenheden/dag)"],
  "Lead L (days)": ["Thời gian giao L (ngày)", "Levertijd L (dagen)"],
  "Target cycle service": ["Mức phục vụ chu kỳ mục tiêu", "Beoogde cyclusservice"],
  "Correlation ρ (AR mode)": ["Tương quan ρ (chế độ AR)", "Correlatie ρ (AR-modus)"],
  "Random lead: ± days": ["Thời gian giao ngẫu nhiên ± ngày", "Willekeurige levertijd ± dagen"],
  "Simulation seed": ["Hạt giống mô phỏng", "Startwaarde simulatie"],
  "What happens to coverage when days are correlated but the independence-based threshold is retained?": ["Độ bao phủ thay đổi ra sao khi các ngày có tương quan nhưng giữ ngưỡng tính theo giả định độc lập?", "Wat gebeurt er met de dekking als dagen gecorreleerd zijn en de grens op basis van onafhankelijkheid blijft gelden?"],
  "Cycle service is P(lead-time demand ≤ R), not fill rate. Normal demands are not truncated. With a random lead time, compare the normal approximation with simulation.": ["Mức phục vụ chu kỳ là P(nhu cầu trong thời gian giao ≤ R), khác với tỷ lệ đáp ứng ngay. Nhu cầu phân phối chuẩn không bị cắt. Khi thời gian giao ngẫu nhiên, hãy so sánh xấp xỉ chuẩn với mô phỏng.", "Cyclusservice is P(vraag tijdens levertijd ≤ R) en verschilt van de direct geleverde fractie. Normaal verdeelde vraag wordt niet afgekapt. Vergelijk bij willekeurige levertijd de normale benadering met de simulatie."],
  "Operate an inventory system": ["Vận hành hệ thống tồn kho", "Een voorraadsysteem beheren"],
  "Track receipts, inventory position and units served immediately.": ["Theo dõi nhập hàng, vị thế tồn kho và số đơn vị đáp ứng ngay.", "Volg ontvangsten, voorraadpositie en direct geleverde eenheden."],
  "Batch Q (units)": ["Cỡ lô Q (đơn vị)", "Partijgrootte Q (eenheden)"],
  "Threshold R (units)": ["Ngưỡng R (đơn vị)", "Bestelpunt R (eenheden)"],
  "Mean daily demand": ["Nhu cầu bình quân ngày", "Gemiddelde dagvraag"],
  "Daily standard deviation": ["Độ lệch chuẩn ngày", "Dagelijkse standaardafwijking"],
  "Horizon, including 30 warm-up days": ["Thời hạn, gồm 30 ngày khởi động", "Horizon inclusief 30 opwarmdagen"],
  "Common seed for comparisons": ["Hạt giống chung để so sánh", "Gelijke startwaarde voor vergelijking"],
  "For identical demand, does increasing Q always eliminate shortages? Also change R.": ["Với cùng nhu cầu, tăng Q có luôn loại bỏ thiếu hàng không? Hãy thử thay đổi cả R.", "Voorkomt een grotere Q bij gelijke vraag altijd tekorten? Wijzig ook R."],
  "Daily review: receive, clear backlog, order, then demand. An order at the start of day t arrives at the start of t+L. Rounded normal demand clipped at zero. Costs: K=€50, h=€3/unit/year, 250 days/year.": ["Mỗi ngày lần lượt nhận hàng, giải quyết tồn đọng, đặt hàng rồi đáp ứng nhu cầu. Đơn đặt đầu ngày t đến đầu ngày t+L. Nhu cầu chuẩn được làm tròn và chặn dưới ở 0. Chi phí K=50 €, h=3 €/đơn vị/năm, 250 ngày/năm.", "Dagelijks eerst ontvangen, achterstand wegwerken, bestellen en dan de vraag verwerken. Een bestelling aan het begin van dag t komt begin t+L aan. Normale vraag wordt afgerond en begrensd op minimaal nul. Kosten K=€50, h=€3/eenheid/jaar, 250 dagen/jaar."],
  "Plan production": ["Lập kế hoạch sản xuất", "Productie plannen"],
  "Compare level and chase plans under a capacity constraint.": ["So sánh kế hoạch sản xuất ổn định và bám sát nhu cầu khi công suất có hạn.", "Vergelijk constante en vraagvolgende productie bij beperkte capaciteit."],
  "Demand by period": ["Nhu cầu mỗi kỳ", "Vraag per periode"],
  "Level production": ["Sản xuất ổn định", "Constante productie"],
  "Capacity per period": ["Công suất mỗi kỳ", "Capaciteit per periode"],
  "Initial inventory": ["Tồn kho ban đầu", "Beginvoorraad"],
  "Previous production": ["Sản lượng kỳ trước", "Vorige productie"],
  "Cost per ending unit per period": ["Chi phí mỗi đơn vị tồn cuối kỳ", "Kosten per eenheid eindvoorraad per periode"],
  "Cost per unit of production change": ["Chi phí mỗi đơn vị thay đổi sản lượng", "Kosten per eenheid productiewijziging"],
  "Can a cheaper plan be selected if it exceeds capacity?": ["Có thể chọn kế hoạch rẻ hơn nếu vượt công suất không?", "Mag een goedkoper plan worden gekozen als het de capaciteit overschrijdt?"],
  "Infeasible plans are not ranked as economical. The calculation excludes per-unit production costs, identical for this example.": ["Kế hoạch không khả thi không được xếp hạng theo hiệu quả chi phí. Phép tính bỏ qua chi phí sản xuất mỗi đơn vị vì chi phí này như nhau trong ví dụ.", "Onhaalbare plannen krijgen geen kostenrangschikking. De berekening laat de productiekosten per eenheid weg omdat ze hier gelijk zijn."],
  "Discounts and total cost": ["Chiết khấu và tổng chi phí", "Kortingen en totale kosten"],
  "Compare price tiers including purchasing, ordering and holding.": ["So sánh các bậc giá khi tính cả chi phí mua, đặt hàng và lưu kho.", "Vergelijk prijsschijven inclusief inkoop-, bestel- en voorraadkosten."],
  "Annual demand D": ["Nhu cầu năm D", "Jaarvraag D"],
  "Cost per order K (€)": ["Chi phí mỗi đơn K (€)", "Kosten per bestelling K (€)"],
  "Annual holding rate i": ["Tỷ lệ chi phí lưu kho năm i", "Jaarlijks voorraadkostenpercentage i"],
  "Prices: Q<1000; 1000–1999; ≥2000": ["Giá theo Q<1000, 1000–1999, ≥2000", "Prijzen bij Q<1000, 1000–1999, ≥2000"],
  "Why can the lowest unit price give a higher total cost?": ["Vì sao đơn giá thấp nhất có thể dẫn đến tổng chi phí cao hơn?", "Waarom kan de laagste eenheidsprijs hogere totale kosten geven?"],
  "All-units discounts, not incremental discounts. Check the feasible quantity in each tier before comparing annual costs.": ["Chiết khấu áp dụng cho toàn bộ đơn hàng, không lũy tiến. Kiểm tra lượng khả thi ở mỗi bậc trước khi so sánh chi phí năm.", "De korting geldt voor alle eenheden en is niet progressief. Controleer per schijf de haalbare hoeveelheid voordat u jaarkosten vergelijkt."],
  "Propagation of orders": ["Lan truyền đơn hàng", "Doorwerking van bestellingen"],
  "Observe how an ordering rule transforms the demand signal.": ["Quan sát cách quy tắc đặt hàng biến đổi tín hiệu nhu cầu.", "Bekijk hoe een bestelregel het vraagsignaal verandert."],
  "Actors’ forecasting": ["Dự báo của các bên", "Voorspelling per schakel"],
  "Immediate customer orders": ["Đơn hàng của khách trực tiếp", "Bestellingen van de directe klant"],
  "Shared final sales": ["Chia sẻ doanh số bán cuối", "Gedeelde eindverkopen"],
  "Forecast window": ["Cửa sổ dự báo", "Voorspellingsvenster"],
  "Lead time in the target": ["Thời gian giao trong mức mục tiêu", "Levertijd in de doelwaarde"],
  "Demand noise: σ": ["Nhiễu nhu cầu σ", "Vraagruis σ"],
  "Increase on day 61": ["Mức tăng ngày 61", "Toename op dag 61"],
  "Final-sales seed": ["Hạt giống doanh số cuối", "Startwaarde eindverkopen"],
  "Does sales sharing reduce amplification for every setting? Compare with a fixed seed.": ["Chia sẻ doanh số có giảm khuếch đại ở mọi thiết lập không? So sánh với cùng hạt giống.", "Vermindert het delen van verkopen de versterking bij elke instelling? Vergelijk met een vaste startwaarde."],
  "Signal-propagation model without physical flows or capacity. Ratios are measured after 30 warm-up days and are not a universal guarantee.": ["Mô hình lan truyền tín hiệu không xét dòng vật chất hay công suất. Các tỷ số đo sau 30 ngày khởi động không bảo đảm kết quả chung cho mọi trường hợp.", "Dit model beschrijft signaaloverdracht zonder fysieke stromen of capaciteit. De verhoudingen worden na 30 opwarmdagen gemeten en geven geen algemene garantie."],
  "Choose a supplier": ["Chọn nhà cung cấp", "Een leverancier kiezen"],
  "Separate a minimum quality requirement from a compensatory score.": ["Tách yêu cầu chất lượng tối thiểu khỏi điểm số cho phép bù trừ.", "Scheid een minimale kwaliteitseis van een compenserende score."],
  "Weights: quality, cost, lead time": ["Trọng số chất lượng, chi phí, thời gian giao", "Gewichten voor kwaliteit, kosten, levertijd"],
  "Ratings A: quality, cost, lead time": ["Điểm A về chất lượng, chi phí, thời gian giao", "Scores A voor kwaliteit, kosten, levertijd"],
  "Ratings B: quality, cost, lead time": ["Điểm B về chất lượng, chi phí, thời gian giao", "Scores B voor kwaliteit, kosten, levertijd"],
  "Minimum quality rating": ["Điểm chất lượng tối thiểu", "Minimale kwaliteitsscore"],
  "Can a good price offset quality below the required minimum?": ["Giá tốt có thể bù cho chất lượng dưới chuẩn tối thiểu không?", "Kan een goede prijs kwaliteit onder het vereiste minimum compenseren?"],
  "All ratings use 1 to 5 with 5 = best, including cost and lead time. Weights are normalised. Quality eligibility is checked before ranking.": ["Mọi điểm từ 1 đến 5, với 5 là tốt nhất, kể cả chi phí và thời gian giao. Trọng số được chuẩn hóa. Kiểm tra điều kiện chất lượng trước khi xếp hạng.", "Alle scores lopen van 1 tot 5 met 5 als beste, ook voor kosten en levertijd. De gewichten worden genormaliseerd. Toets de kwaliteitseis vóór rangschikking."],
  "Classify items · ABC": ["Phân loại mặt hàng · ABC", "Artikelen indelen · ABC"],
  "Distinguish unit price from annual consumption value.": ["Phân biệt đơn giá với giá trị tiêu thụ hằng năm.", "Onderscheid eenheidsprijs van jaarlijkse verbruikswaarde."],
  "Unit prices of items": ["Đơn giá các mặt hàng", "Eenheidsprijzen van artikelen"],
  "Corresponding annual demand": ["Nhu cầu năm tương ứng", "Bijbehorende jaarvraag"],
  "Can a low-price item belong to class A?": ["Mặt hàng giá thấp có thể thuộc nhóm A không?", "Kan een goedkoop artikel in klasse A vallen?"],
  "Thresholds: 80% and 95%. An item crossing a threshold stays in the class it completes. Annual value is not technical criticality.": ["Ngưỡng 80% và 95%. Mặt hàng vượt ngưỡng vẫn thuộc nhóm mà nó hoàn tất. Giá trị năm không phản ánh mức độ trọng yếu kỹ thuật.", "Drempels van 80% en 95%. Een artikel dat een grens overschrijdt blijft in de klasse die het afsluit. Jaarwaarde zegt niets over technisch belang."],
  "Parallel operations": ["Công đoạn song song", "Parallelle bewerkingen"],
  "Identify what blocks the start of assembly.": ["Xác định yếu tố cản trở bắt đầu lắp ráp.", "Bepaal wat de start van de assemblage blokkeert."],
  "Cutting (days)": ["Cắt (ngày)", "Snijden (dagen)"],
  "Trims (days)": ["Phụ liệu (ngày)", "Fournituren (dagen)"],
  "Assembly (days)": ["Lắp ráp (ngày)", "Assemblage (dagen)"],
  "Delivery (days)": ["Giao hàng (ngày)", "Levering (dagen)"],
  "Does reducing cutting from 2 to 1 day speed up delivery? What about trims from 3 to 2?": ["Rút ngắn thời gian cắt từ 2 ngày xuống 1 có giúp giao sớm hơn không? Còn phụ liệu từ 3 ngày xuống 2 thì sao?", "Versnelt de levering als het snijden van 2 naar 1 dag gaat? En als fournituren van 3 naar 2 dagen gaan?"],
  "Preparations start together; assembly waits for both. Shared resources and additional waiting are not modelled.": ["Hai khâu chuẩn bị bắt đầu cùng lúc. Lắp ráp phải chờ cả hai. Mô hình không xét tài nguyên chung hay thời gian chờ thêm.", "De voorbereidingen beginnen tegelijk. Assemblage wacht op beide. Gedeelde middelen en extra wachttijd zijn buiten beschouwing gelaten."],
  "Use space-separated numbers with a decimal point.": ["Nhập các số cách nhau bằng khoảng trắng, dùng dấu chấm thập phân.", "Scheid getallen met spaties en gebruik een decimale punt."],
  "Value outside allowed range: ": ["Giá trị ngoài phạm vi cho phép · ", "Waarde buiten toegestaan bereik · "],
  "Enter exactly three tier prices.": ["Nhập đúng ba mức giá.", "Voer precies drie prijzen in."],
  "Theoretical Q* (units)": ["Cỡ lô lý thuyết Q* (đơn vị)", "Theoretische Q* (eenheden)"],
  "Selected Q (units)": ["Cỡ lô đã chọn Q (đơn vị)", "Gekozen Q (eenheden)"],
  "Relevant annual cost (€)": ["Chi phí năm liên quan (€)", "Relevante jaarkosten (€)"],
  "Ordering (€/year)": ["Đặt hàng (€/năm)", "Bestellen (€/jaar)"],
  "Holding (€/year)": ["Lưu kho (€/năm)", "Voorraad (€/jaar)"],
  "Orders per year": ["Số đơn mỗi năm", "Bestellingen per jaar"],
  "Mean inventory (units)": ["Tồn kho trung bình (đơn vị)", "Gemiddelde voorraad (eenheden)"],
  "Safety stock (units)": ["Tồn kho an toàn (đơn vị)", "Veiligheidsvoorraad (eenheden)"],
  "Continuous threshold (units)": ["Ngưỡng liên tục (đơn vị)", "Continue grens (eenheden)"],
  "Integer threshold R (units)": ["Ngưỡng nguyên R (đơn vị)", "Geheel bestelpunt R (eenheden)"],
  "Lead-time standard deviation (units)": ["Độ lệch chuẩn trong thời gian giao (đơn vị)", "Standaardafwijking tijdens levertijd (eenheden)"],
  "One-sided quantile z": ["Phân vị một phía z", "Eenzijdig kwantiel z"],
  "Simulated coverage of R": ["Độ bao phủ mô phỏng của R", "Gesimuleerde dekking van R"],
  "Coverage of iid threshold": ["Độ bao phủ ngưỡng iid", "Dekking van iid-grens"],
  "Immediate fill rate": ["Tỷ lệ đáp ứng ngay", "Direct geleverde fractie"],
  "Days with no new shortage": ["Ngày không phát sinh thiếu hàng", "Dagen zonder nieuw tekort"],
  "Final backlog (units)": ["Tồn đọng cuối kỳ (đơn vị)", "Eindachterstand (eenheden)"],
  "Holding after warmup (€)": ["Lưu kho sau khởi động (€)", "Voorraad na opwarming (€)"],
  "Ordering after warmup (€)": ["Đặt hàng sau khởi động (€)", "Bestellen na opwarming (€)"],
  "Total time (days)": ["Tổng thời gian (ngày)", "Totale tijd (dagen)"],
  "Cutting float (days)": ["Dự trữ thời gian cắt (ngày)", "Speling snijden (dagen)"],
  "Trims float (days)": ["Dự trữ thời gian phụ liệu (ngày)", "Speling fournituren (dagen)"],
  "Time if all tasks were sequential": ["Thời gian nếu làm tuần tự", "Tijd bij opeenvolgende taken"],
  "Intercept a": ["Hệ số chặn a", "Asafsnede a"],
  "Slope b (units/period)": ["Độ dốc b (đơn vị/kỳ)", "Helling b (eenheden/periode)"],
  "Historical fit R²": ["Mức khớp quá khứ R²", "Historische passing R²"],
  "Next forecast (units)": ["Dự báo kế tiếp (đơn vị)", "Volgende voorspelling (eenheden)"],
  "Sum of indices": ["Tổng các chỉ số", "Som van indices"],
  "Total forecast (units)": ["Tổng dự báo (đơn vị)", "Totale prognose (eenheden)"],
  "Level-plan cost (€)": ["Chi phí kế hoạch ổn định (€)", "Kosten constant plan (€)"],
  "Chase-plan cost (€)": ["Chi phí kế hoạch bám nhu cầu (€)", "Kosten vraagvolgend plan (€)"],
  "Level plan feasible": ["Kế hoạch ổn định khả thi", "Constant plan haalbaar"],
  "Chase plan feasible": ["Kế hoạch bám nhu cầu khả thi", "Vraagvolgend plan haalbaar"],
  "Selected price (€/unit)": ["Giá đã chọn (€/đơn vị)", "Gekozen prijs (€/eenheid)"],
  "Supplier A score / 5": ["Điểm nhà cung cấp A / 5", "Score leverancier A / 5"],
  "Supplier B score / 5": ["Điểm nhà cung cấp B / 5", "Score leverancier B / 5"],
  "A eligible": ["A đủ điều kiện", "A toegelaten"],
  "B eligible": ["B đủ điều kiện", "B toegelaten"],
  "Eligible choice": ["Lựa chọn đủ điều kiện", "Toelaatbare keuze"],
  "Naive": ["Dự báo ngây thơ", "Naïef"],
  "Moving average · SMA": ["Trung bình trượt · SMA", "Voortschrijdend gemiddelde · SMA"],
  "Weighted average · WMA": ["Trung bình có trọng số · WMA", "Gewogen gemiddelde · WMA"],
  "Simple smoothing · SES": ["San bằng mũ đơn · SES", "Enkelvoudige afvlakking · SES"],
  "Holt (level + slope)": ["Holt (mức + độ dốc)", "Holt (niveau + helling)"],
  "Final sales": ["Bán cuối", "Eindverkopen"],
  "Retailer orders": ["Đơn bán lẻ", "Winkelorders"],
  "Factory orders": ["Đơn nhà máy", "Fabrieksorders"],
  "Supplier orders": ["Đơn nhà cung cấp", "Leveranciersorders"],
  "Observed demand": ["Nhu cầu quan sát", "Waargenomen vraag"],
  "Fitted line": ["Đường khớp", "Aangepaste lijn"],
  "Ordering": ["Đặt hàng", "Bestellen"],
  "Holding": ["Lưu kho", "Voorraadhouden"],
  "Total cost": ["Tổng chi phí", "Totale kosten"],
  "On-hand stock": ["Tồn kho thực có", "Fysieke voorraad"],
  "Inventory position": ["Vị thế tồn kho", "Voorraadpositie"],
  "Backlog": ["Tồn đọng", "Achterstand"],
  "Demand": ["Nhu cầu", "Vraag"],
  "Chase production": ["Sản xuất bám nhu cầu", "Vraagvolgende productie"],
  "Capacity": ["Công suất", "Capaciteit"],
  "Annual value": ["Giá trị năm", "Jaarwaarde"],
  "Cumulative share": ["Tỷ trọng tích lũy", "Cumulatief aandeel"],
  "Seasonal index": ["Chỉ số mùa vụ", "Seizoensindex"],
  "Forecast": ["Dự báo", "Voorspelling"],
  "Unit price": ["Đơn giá", "Eenheidsprijs"],
  "Bias": ["Độ chệch", "Vertekening"],
  "Period": ["Kỳ", "Periode"],
  "Day": ["Ngày", "Dag"],
  "Received": ["Đã nhận", "Ontvangen"],
  "Order": ["Đơn hàng", "Bestelling"],
  "Number of lots": ["Số lô", "Aantal partijen"],
  "Served immediately": ["Đáp ứng ngay", "Direct geleverd"],
  "New shortage": ["Thiếu hàng mới", "Nieuw tekort"],
  "Net inventory": ["Tồn kho ròng", "Nettovoorraad"],
  "On order": ["Đang đặt hàng", "In bestelling"],
  "Holding cost": ["Chi phí lưu kho", "Voorraadkosten"],
  "Ordering cost": ["Chi phí đặt hàng", "Bestelkosten"],
  "Year": ["Năm", "Jaar"],
  "Quarter": ["Quý", "Kwartaal"],
  "Year mean": ["Trung bình năm", "Jaargemiddelde"],
  "Ratio": ["Tỷ số", "Verhouding"],
  "Annual purchasing": ["Mua hàng năm", "Jaarlijkse inkoop"],
  "Stage": ["Khâu", "Schakel"],
  "Variance": ["Phương sai", "Variantie"],
  "Ratio relative to sales": ["Tỷ số so với doanh số", "Verhouding tot verkoop"],
  "Normalised weight": ["Trọng số chuẩn hóa", "Genormaliseerd gewicht"],
  "Criterion": ["Tiêu chí", "Criterium"],
  "Contribution A": ["Đóng góp A", "Bijdrage A"],
  "Contribution B": ["Đóng góp B", "Bijdrage B"],
  "Item": ["Mặt hàng", "Artikel"],
  "Annual demand": ["Nhu cầu năm", "Jaarvraag"],
  "Share": ["Tỷ trọng", "Aandeel"],
  "Class": ["Nhóm", "Klasse"],
  "Task": ["Nhiệm vụ", "Taak"],
  "Start": ["Bắt đầu", "Start"],
  "Duration": ["Thời lượng", "Duur"],
  "Finish": ["Kết thúc", "Einde"],
  "Float": ["Dự trữ thời gian", "Speling"],
  "Critical": ["Găng", "Kritiek"],
  "Level-plan inventory": ["Tồn kho kế hoạch ổn định", "Voorraad constant plan"],
  "Chase-plan inventory": ["Tồn kho kế hoạch bám nhu cầu", "Voorraad vraagvolgend plan"],
  "Total annual value (€)": ["Tổng giá trị năm (€)", "Totale jaarwaarde (€)"],
  "Total annual cost (€)": ["Tổng chi phí năm (€)", "Totale jaarkosten (€)"],
  "Class ": ["Mặt hàng nhóm ", "Artikelen klasse "],
  "Infeasible": ["Không khả thi", "Onhaalbaar"],
  "None eligible": ["Không có lựa chọn đủ điều kiện", "Geen geschikte keuze"],
  "sales": ["doanh số", "verkopen"],
  "No defined values for this chart.": ["Không có giá trị xác định cho đồ thị này.", "Geen gedefinieerde waarden voor deze grafiek."],
  "Exact values are available in the table.": ["Giá trị chính xác có trong bảng.", "De tabel bevat de exacte waarden."],
  "Units": ["Đơn vị", "Eenheden"],
  "No table available.": ["Không có bảng kết quả.", "Geen tabel beschikbaar."],
  "500 rows shown. The CSV contains every row.": ["Hiển thị 500 hàng. Tệp CSV có đầy đủ các hàng.", "500 rijen getoond. De CSV bevat alle rijen."],
  "Cutting": ["Cắt", "Snijden"],
  "Trims": ["Phụ liệu", "Fournituren"],
  "Assembly": ["Lắp ráp", "Assemblage"],
  "Delivery": ["Giao hàng", "Levering"],
  "Critical path: orange · float: green": ["Đường găng màu cam · dự trữ thời gian màu xanh", "Kritiek pad in oranje · speling in groen"],
  "Gantt chart of operations": ["Biểu đồ Gantt các công đoạn", "Gantt-diagram van bewerkingen"],
  "Preparation operations are parallel": ["Các khâu chuẩn bị song song", "Voorbereidingstaken lopen parallel"],
  "float": ["dự trữ thời gian", "speling"],
  "Elapsed time (days)": ["Thời gian đã qua (ngày)", "Verstreken tijd (dagen)"],
  "Deterministic demand: every lead-time period contains exactly": ["Nhu cầu tất định, mỗi khoảng giao hàng có đúng", "Deterministische vraag, elke levertijd omvat precies"],
  "units. No safety stock is required.": ["đơn vị. Không cần tồn kho an toàn.", "eenheden. Geen veiligheidsvoorraad nodig."],
  "Identical experiments": ["Các thí nghiệm giống nhau", "Identieke experimenten"],
  "Lead-time demand (units)": ["Nhu cầu trong thời gian giao (đơn vị)", "Vraag tijdens levertijd (eenheden)"],
  "Number of experiments": ["Số thí nghiệm", "Aantal experimenten"],
  "R under independence": ["R khi độc lập", "R bij onafhankelijkheid"],
  "Total lead-time demand": ["Tổng nhu cầu trong thời gian giao", "Totale vraag tijdens levertijd"],
  "experiments": ["thí nghiệm", "experimenten"],
  "Simulated distribution and reorder thresholds": ["Phân phối mô phỏng và ngưỡng đặt hàng lại", "Gesimuleerde verdeling en bestelpunten"],
  "Simulated distribution of lead-time demand": ["Phân phối mô phỏng nhu cầu trong thời gian giao", "Gesimuleerde verdeling van de vraag tijdens levertijd"],
  "Total demand during L (units)": ["Tổng nhu cầu trong L (đơn vị)", "Totale vraag tijdens L (eenheden)"],
  "Seasonal indices · mean = 1": ["Chỉ số mùa vụ · trung bình = 1", "Seizoensindices · gemiddelde = 1"],
  "Dimensionless index": ["Chỉ số không thứ nguyên", "Dimensieloze index"],
  "Allocation of the annual forecast": ["Phân bổ dự báo năm", "Verdeling van de jaarprognose"],
  "Annual cost against batch size": ["Chi phí năm theo cỡ lô", "Jaarkosten naar partijgrootte"],
  "Quantity Q (units)": ["Số lượng Q (đơn vị)", "Hoeveelheid Q (eenheden)"],
  "Cost (€/year)": ["Chi phí (€/năm)", "Kosten (€/jaar)"],
  "Three cycles at the selected batch": ["Ba chu kỳ với cỡ lô đã chọn", "Drie cycli met de gekozen partij"],
  "Time (working days)": ["Thời gian (ngày làm việc)", "Tijd (werkdagen)"],
  "Total cost (€/year)": ["Tổng chi phí (€/năm)", "Totale kosten (€/jaar)"],
  "Outstanding backlog": ["Tồn đọng chưa đáp ứng", "Openstaande achterstand"],
  "Amplification after 30 warmup days": ["Khuếch đại sau 30 ngày khởi động", "Versterking na 30 opwarmdagen"],
  "Variance ratio": ["Tỷ số phương sai", "Variantieverhouding"],
  "Rating: 5 = best": ["Điểm 5 là tốt nhất", "Score 5 is het beste"],
  "Quality": ["Chất lượng", "Kwaliteit"],
  "Cost": ["Chi phí", "Kosten"],
  "Lead time": ["Thời gian giao", "Levertijd"],
  "Annual value by item": ["Giá trị năm theo mặt hàng", "Jaarwaarde per artikel"],
  "Value (€/year)": ["Giá trị (€/năm)", "Waarde (€/jaar)"],
  "Cumulative share of value": ["Tỷ trọng giá trị tích lũy", "Cumulatief waardeaandeel"],
  "Cumulative share (%)": ["Tỷ trọng tích lũy (%)", "Cumulatief aandeel (%)"],
  "Net inventory of each plan": ["Tồn kho ròng từng kế hoạch", "Nettovoorraad per plan"],
  "Error e = observed demand − forecast. MAE = mean |e|; RMSE = √mean(e²).": ["Sai số e = nhu cầu quan sát − dự báo. MAE = trung bình abs(e). RMSE = √trung bình(e²).", "Fout e = waargenomen vraag − voorspelling. MAE = gemiddelde abs(e). RMSE = √gemiddelde(e²)."],
  "Year means": ["Trung bình từng năm", "Jaargemiddelden"],
  "Indices = average ratios for each quarter": ["Chỉ số = trung bình các tỷ số từng quý", "Indices = gemiddelde verhoudingen per kwartaal"],
  "Quarterly forecast": ["Dự báo quý", "Kwartaalprognose"],
  "units/day": ["đơn vị/ngày", "eenheden/dag"],
  "Feasible batches to compare": ["Cỡ lô khả thi cần so sánh", "Te vergelijken haalbare partijen"],
  "mean stock": ["tồn kho trung bình", "gemiddelde voorraad"],
  "The square root covers the entire fraction. Both costs use the same year.": ["Căn bậc hai bao trùm cả phân số. Hai chi phí tính trên cùng năm.", "De vierkantswortel omvat de hele breuk. Beide kosten gelden voor hetzelfde jaar."],
  "Round R upward only at the end. The 95% one-sided quantile is 1.64485, not 1.96.": ["Chỉ làm tròn R lên khi kết thúc. Phân vị một phía 95% là 1,64485, không phải 1,96.", "Rond R pas aan het eind naar boven af. Het eenzijdige 95%-kwantiel is 1,64485 en niet 1,96."],
  "Scored period": ["Kỳ đánh giá", "Beoordelingsperiode"],
  "days": ["ngày", "dagen"],
  "Last day": ["Ngày cuối", "Laatste dag"],
  "net stock": ["tồn kho ròng", "nettovoorraad"],
  "Ordering and holding costs are measured on scored days. Outstanding orders are included in inventory position.": ["Chi phí đặt hàng và lưu kho được tính trong các ngày đánh giá. Vị thế tồn kho gồm cả đơn hàng đang về.", "Bestel- en voorraadkosten worden over de beoordelingsdagen berekend. Openstaande bestellingen tellen mee voor de voorraadpositie."],
  "Level plan": ["Kế hoạch ổn định", "Constant plan"],
  "Chase plan": ["Kế hoạch bám nhu cầu", "Vraagvolgend plan"],
  "holding": ["lưu kho", "voorraad"],
  "changes": ["thay đổi", "wijzigingen"],
  "capacity respected": ["đúng công suất", "binnen capaciteit"],
  "no shortage": ["không thiếu hàng", "geen tekort"],
  "infeasible": ["không khả thi", "onhaalbaar"],
  "After the quality constraint, choice": ["Sau ràng buộc chất lượng, chọn", "Keuze na de kwaliteitseis"],
  "no eligible supplier": ["không nhà cung cấp nào đủ điều kiện", "geen geschikte leverancier"],
  "share": ["tỷ trọng", "aandeel"],
  "cumulative": ["tích lũy", "cumulatief"],
  "Adding the two preparations would double-count the time when they run together.": ["Cộng hai thời gian chuẩn bị sẽ tính hai lần phần thời gian song song.", "Optellen van beide voorbereidingen telt de gelijktijdige tijd dubbel."],
  "No common target dates are available to compare every method. A forecast can be calculated, but its accuracy cannot be inferred from this example alone.": ["Không có ngày dự báo chung để so sánh mọi phương pháp. Có thể tính dự báo nhưng chỉ ví dụ này không đủ đánh giá độ chính xác.", "Geen gemeenschappelijke doeldatums om alle methoden te vergelijken. Een voorspelling is mogelijk, maar dit voorbeeld alleen toont de nauwkeurigheid niet aan."],
  "R² is undefined because observed demand is constant.": ["R² không xác định vì nhu cầu quan sát không đổi.", "R² is ongedefinieerd omdat de waargenomen vraag constant is."],
  "Coverage of R and 95% Wilson interval": ["Độ bao phủ của R và khoảng Wilson 95%", "Dekking van R en 95%-Wilsoninterval"],
  "This interval measures Monte Carlo uncertainty only, not uncertainty in model parameters.": ["Khoảng này chỉ đo độ bất định Monte Carlo, không đo độ bất định của tham số mô hình.", "Dit interval meet uitsluitend de Monte Carlo-onzekerheid en niet de onzekerheid van modelparameters."],
  "If the iid formula is retained": ["Nếu giữ công thức iid", "Bij behoud van de iid-formule"],
  "coverage": ["độ bao phủ", "dekking"],
  "Under the current assumptions": ["Với các giả định hiện tại", "Onder de huidige aannames"],
  "A discrete uniform lead time mixes several distributions: the normal-based threshold is an approximation. Compare its coverage with the requested target.": ["Thời gian giao phân phối đều rời rạc trộn nhiều phân phối. Ngưỡng dựa trên phân phối chuẩn chỉ là xấp xỉ. Hãy so sánh độ bao phủ với mục tiêu.", "Een discrete uniforme levertijd mengt verdelingen. De grens op basis van de normale verdeling is een benadering. Vergelijk de dekking met het doel."],
  "of simulated daily demands are negative. The normal model becomes poorly suited to these parameters. Values remain untruncated to expose this model limitation.": ["nhu cầu ngày mô phỏng là âm. Mô hình chuẩn kém phù hợp với các tham số này. Giữ nguyên giá trị chưa cắt để thấy giới hạn của mô hình.", "van de gesimuleerde dagvragen is negatief. Het normale model past slecht bij deze parameters. De waarden blijven onafgekapt om deze beperking te tonen."],
  "A plan exceeding capacity or producing negative inventory has no feasible total cost. Adjust capacity, production or initial stock.": ["Kế hoạch vượt công suất hoặc tạo tồn kho âm không có tổng chi phí khả thi. Hãy điều chỉnh công suất, sản lượng hoặc tồn ban đầu.", "Een plan boven de capaciteit of met negatieve voorraad heeft geen haalbare totale kosten. Pas capaciteit, productie of beginvoorraad aan."],
  "Sales variance is zero: the amplification ratio is undefined.": ["Phương sai doanh số bằng 0 nên tỷ số khuếch đại không xác định.", "De verkoopvariantie is nul. De versterkingsverhouding is ongedefinieerd."],
  "Compare with saved scenario A": ["So sánh với kịch bản A đã lưu", "Vergelijken met opgeslagen scenario A"],
  "Metric": ["Chỉ số", "Maatstaf"],
  "Observe the result": ["Quan sát kết quả", "Resultaat bekijken"],
  "Same seed = same experiment": ["Cùng hạt giống = cùng thí nghiệm", "Zelfde startwaarde = zelfde experiment"],
  "Save scenario A": ["Lưu kịch bản A", "Scenario A opslaan"],
  "Clear comparison": ["Xóa so sánh", "Vergelijking wissen"],
  "Chart SVG": ["Đồ thị SVG", "SVG-grafiek"],
  "Scenario JSON": ["Kịch bản JSON", "JSON-scenario"],
  "Understand the calculation": ["Hiểu cách tính", "Berekening begrijpen"],
  "View data and intermediate results": ["Xem dữ liệu và kết quả trung gian", "Gegevens en tussenresultaten bekijken"],
  "Scenario A saved. Change a parameter to compare.": ["Đã lưu kịch bản A. Đổi một tham số để so sánh.", "Scenario A opgeslagen. Wijzig een parameter om te vergelijken."],
  "Check the parameters": ["Kiểm tra tham số", "Controleer de parameters"],
  "OBSERVE · CALCULATE · INTERPRET": ["QUAN SÁT · TÍNH TOÁN · DIỄN GIẢI", "WAARNEMEN · BEREKENEN · INTERPRETEREN"],
  "The SCM laboratory": ["Phòng thí nghiệm SCM", "Het SCM-lab"],
  "Eleven workshops to make formulas concrete. Change one input, predict the effect, then check.": ["Mười một bài thực hành giúp cụ thể hóa công thức. Đổi một đầu vào, dự đoán tác động rồi kiểm tra.", "Elf practica maken de formules concreet. Wijzig één invoerwaarde, voorspel het effect en controleer."],
  "workshops": ["bài thực hành", "practica"],
  "Choose a workshop": ["Chọn bài thực hành", "Kies een practicum"],
  "Calculate and visualise": ["Tính và trực quan hóa", "Berekenen en visualiseren"],
  "Reset": ["Đặt lại", "Herstellen"],
  "Auto update": ["Tự động cập nhật", "Automatisch bijwerken"],
  "Yes": ["Có", "Ja"],
  "No": ["Không", "Nee"],
  "Count": ["Số lần", "Aantal"],
  "Price": ["Giá", "Prijs"],
  "Selected": ["Đã chọn", "Gekozen"],
  "t centered": ["t trừ trung bình", "gecentreerde t"],
  "y centered": ["y trừ trung bình", "gecentreerde y"],
  "product": ["tích", "product"],
  "time squared": ["bình phương thời gian", "tijd in het kwadraat"],
  "fitted": ["giá trị khớp", "geschat"],
  "low": ["cận dưới", "ondergrens"],
  "high": ["cận trên", "bovengrens"],
  "Low": ["Cận dưới", "Ondergrens"],
  "High": ["Cận trên", "Bovengrens"],
  "count": ["tần số", "frequentie"],
  "midpoint": ["trung điểm", "midden"],
  "Fill rate": ["Tỷ lệ đáp ứng ngay", "Direct geleverde fractie"],
  "Data": ["Dữ liệu", "Gegevens"],
  "Total value": ["Tổng giá trị", "Totale waarde"],
  "finite number required.": ["cần số hữu hạn.", "eindig getal vereist."],
  "nonnegative value required.": ["cần giá trị không âm.", "niet-negatieve waarde vereist."],
  "positive value required.": ["cần giá trị dương.", "positieve waarde vereist."],
  "positive lead time required.": ["thời gian giao phải dương, độ dao động phải nhỏ hơn L.", "de levertijd moet positief zijn en de spreiding kleiner dan L."],
  "history shorter than window.": ["Lịch sử ngắn hơn cửa sổ.", "De gegevensreeks is korter dan het venster."],
  "positive sum of weights required.": ["Tổng trọng số phải dương.", "De som van de gewichten moet positief zijn."],
  "positive total weight required.": ["Tổng trọng số phải dương.", "Het totale gewicht moet positief zijn."],
  "complete four-quarter years required.": ["Cần đủ bốn quý cho mỗi năm.", "Elk jaar moet vier volledige kwartalen bevatten."],
  "EPQ requires production rate above demand rate.": ["EPQ yêu cầu tốc độ sản xuất cao hơn tốc độ nhu cầu.", "EPQ vereist een productietempo boven de vraag."],
  "matching criteria and weights required.": ["Số tiêu chí và trọng số phải bằng nhau.", "Evenveel criteria als gewichten vereist."],
  "ratings between 1 and 5.": ["Điểm phải từ 1 đến 5.", "Scores moeten tussen 1 en 5 liggen."],
  "prices and demands must have matching lengths.": ["Số mức giá và nhu cầu phải bằng nhau.", "Prijzen en vraag moeten evenveel waarden bevatten."],
  "horizon must exceed warmup.": ["Thời hạn phải dài hơn giai đoạn khởi động.", "De horizon moet langer zijn dan de opwarmperiode."],
  "required.": ["bắt buộc.", "vereist."],
  "integer outside allowed range.": ["số nguyên ngoài phạm vi cho phép.", "geheel getal buiten toegestaan bereik."]
};
const bi=(fr,en)=>({fr,en,vi:words[en]?.[0]??en,nl:words[en]?.[1]??en}), num=(key,fr,en,value,min=0,max=1000000,step=1)=>({key,label:bi(fr,en),value,min,max,step,type:'number'}),txt=(key,fr,en,value)=>({key,label:bi(fr,en),value,type:'text'}),range=(key,fr,en,value,min,max,step=1)=>({...num(key,fr,en,value,min,max,step),type:'range'}),select=(key,fr,en,value,options)=>({key,label:bi(fr,en),value,options,type:'select'});
const guideLabels={"en": ["Purpose", "Practical objective", "Why it matters"], "fr": ["But", "Objectif pratique", "Enjeu"], "nl": ["Doel", "Leerdoel", "Waarom dit telt"], "vi": ["Mục đích", "Mục tiêu thực hành", "Ý nghĩa"]};
const guidedTasks={
  "forecast": {
    "en": [
      "Select a level shift. Compare moving averages over 2 and 6 periods.",
      "A longer window smooths noise but can delay replenishment after a sudden change."
    ],
    "fr": [
      "Choisissez une rupture de niveau et comparez les moyennes sur 2 et 6 périodes.",
      "Une fenêtre longue atténue le bruit mais peut retarder le réassort après une rupture."
    ],
    "nl": [
      "Kies een niveauverschuiving. Vergelijk gemiddelden over 2 en 6 perioden.",
      "Een langer venster dempt ruis maar kan de bevoorrading na een omslag vertragen."
    ],
    "vi": [
      "Chọn chuỗi có thay đổi mức. So sánh trung bình trượt 2 và 6 kỳ.",
      "Cửa sổ dài làm giảm nhiễu nhưng có thể khiến việc bổ sung hàng bị chậm sau biến động."
    ]
  },
  "trend": {
    "en": [
      "Select quarterly indices and double the annual forecast.",
      "The quarterly quantities change, while the seasonal shares stay fixed."
    ],
    "fr": [
      "Choisissez les indices trimestriels et doublez la prévision annuelle.",
      "Les quantités trimestrielles changent, les parts saisonnières restent fixes."
    ],
    "nl": [
      "Kies kwartaalindices en verdubbel de jaarprognose.",
      "De kwartaalaantallen veranderen, de seizoensaandelen blijven gelijk."
    ],
    "vi": [
      "Chọn chỉ số theo quý và tăng gấp đôi dự báo năm.",
      "Số lượng theo quý thay đổi nhưng tỷ trọng theo mùa giữ nguyên."
    ]
  },
  "eoq": {
    "en": [
      "In EOQ mode, double annual demand and compare the two optimal quantities.",
      "The square-root rule means orders grow more slowly than demand."
    ],
    "fr": [
      "En mode EOQ, doublez la demande annuelle et comparez les deux quantités optimales.",
      "La taille du lot augmente avec la racine carrée de la demande."
    ],
    "nl": [
      "Verdubbel in de EOQ-modus de jaarvraag. Vergelijk de optimale bestelhoeveelheden.",
      "De bestelhoeveelheid groeit met de wortel van de vraag."
    ],
    "vi": [
      "Trong mô hình EOQ, tăng gấp đôi nhu cầu năm rồi so sánh hai lượng đặt tối ưu.",
      "Lượng đặt hàng tăng theo căn bậc hai của nhu cầu."
    ]
  },
  "safety": {
    "en": [
      "Keep the seed fixed and switch from independent to correlated days. Compare coverage.",
      "If demand stays high for several days, the original buffer may fall short."
    ],
    "fr": [
      "À graine fixe, passez de jours indépendants à des jours corrélés. Comparez la couverture.",
      "Si la demande reste forte plusieurs jours, le stock de sécurité initial peut manquer."
    ],
    "nl": [
      "Wissel bij dezelfde startwaarde van onafhankelijke naar gecorreleerde dagen. Vergelijk de dekking.",
      "Bij meerdere dagen hoge vraag kan de oorspronkelijke buffer te klein zijn."
    ],
    "vi": [
      "Giữ hạt giống, chuyển từ các ngày độc lập sang các ngày có tương quan. So sánh độ phủ.",
      "Khi nhu cầu cao kéo dài nhiều ngày, mức dự trữ ban đầu có thể không đủ."
    ]
  },
  "inventory": {
    "en": [
      "Keep Q fixed. Raise R and compare shortages on the same demand path.",
      "Ordering earlier can protect service while increasing stock on hand."
    ],
    "fr": [
      "Gardez Q fixe. Augmentez R et comparez les ruptures pour la même demande.",
      "Commander plus tôt peut améliorer le service et augmenter le stock disponible."
    ],
    "nl": [
      "Houd Q vast. Verhoog R en vergelijk tekorten bij hetzelfde vraagverloop.",
      "Eerder bestellen kan de service verbeteren en de voorraad vergroten."
    ],
    "vi": [
      "Giữ Q, tăng R và so sánh số lần thiếu hàng trên cùng chuỗi nhu cầu.",
      "Đặt hàng sớm hơn có thể cải thiện mức phục vụ đồng thời tăng tồn kho."
    ]
  },
  "production": {
    "en": [
      "Reduce period capacity from 140 to 110. Compare feasibility before cost.",
      "A low-cost plan is of little use if peak production exceeds capacity."
    ],
    "fr": [
      "Réduisez la capacité de 140 à 110. Vérifiez la faisabilité avant de comparer les coûts.",
      "Un plan économique reste inexécutable si son pic de production dépasse la capacité."
    ],
    "nl": [
      "Verlaag de capaciteit van 140 naar 110. Toets eerst de haalbaarheid en vergelijk dan de kosten.",
      "Een goedkoop plan is onuitvoerbaar als de productiepiek de capaciteit overschrijdt."
    ],
    "vi": [
      "Giảm công suất mỗi kỳ từ 140 còn 110. Kiểm tra tính khả thi trước khi so sánh chi phí.",
      "Kế hoạch có chi phí thấp vẫn không thể thực hiện nếu sản lượng đỉnh vượt công suất."
    ]
  },
  "discount": {
    "en": [
      "Raise the annual holding rate and check which price tier wins.",
      "Savings per item can vanish when larger batches sit in stock."
    ],
    "fr": [
      "Augmentez le taux de détention annuel et relevez le palier retenu.",
      "Le stockage d’un lot plus grand peut absorber la remise obtenue."
    ],
    "nl": [
      "Verhoog het jaarlijkse voorraadkostenpercentage. Welke prijsschijf wint?",
      "Extra voorraadkosten bij grotere partijen kunnen de korting tenietdoen."
    ],
    "vi": [
      "Tăng tỷ lệ chi phí lưu kho hằng năm và kiểm tra bậc giá được chọn.",
      "Chi phí giữ lô hàng lớn có thể làm mất lợi ích của chiết khấu."
    ]
  },
  "bullwhip": {
    "en": [
      "Switch to shared final sales without changing the seed. Compare upstream variability.",
      "A high variance ratio signals that production sees larger swings than customers create."
    ],
    "fr": [
      "Partagez les ventes finales sans changer la graine. Comparez la variabilité en amont.",
      "Un rapport de variances élevé signale une amplification des fluctuations côté production."
    ],
    "nl": [
      "Deel de eindverkoop bij dezelfde startwaarde. Vergelijk de variatie stroomopwaarts.",
      "Een hoge variantieverhouding wijst op sterkere schommelingen bij de producent."
    ],
    "vi": [
      "Bật chia sẻ doanh số cuối chuỗi và giữ nguyên hạt giống. So sánh biến động ở thượng nguồn.",
      "Tỷ số phương sai lớn báo hiệu sản xuất phải chịu dao động mạnh hơn nhu cầu thực."
    ]
  },
  "sourcing": {
    "en": [
      "Raise minimum quality from 4 to 5. Compare the scores and the eligible suppliers.",
      "A good overall score cannot compensate for a failed mandatory criterion."
    ],
    "fr": [
      "Relevez le minimum de qualité de 4 à 5. Comparez les notes et les fournisseurs admissibles.",
      "Une bonne note globale ne compense pas le non-respect d’une exigence obligatoire."
    ],
    "nl": [
      "Verhoog de minimale kwaliteit van 4 naar 5. Vergelijk de scores en de toegelaten leveranciers.",
      "Een hoge totaalscore compenseert geen tekort op een verplichte eis."
    ],
    "vi": [
      "Nâng điểm chất lượng tối thiểu từ 4 lên 5. So sánh điểm và danh sách đủ điều kiện.",
      "Điểm tổng hợp cao không bù được việc thiếu một điều kiện bắt buộc."
    ]
  },
  "abc": {
    "en": [
      "Change the last annual quantity from 700 to 9000. Keep prices fixed and rank the items again.",
      "A low-priced item can deserve close control when volume is high."
    ],
    "fr": [
      "Passez la dernière quantité annuelle de 700 à 9 000. Gardez les prix et refaites le classement.",
      "Un article bon marché consommé en volume peut justifier un suivi étroit."
    ],
    "nl": [
      "Verhoog de laatste jaarhoeveelheid van 700 naar 9000. Houd de prijzen vast en vergelijk de rangorde.",
      "Een goedkoop artikel kan door een groot volume extra aandacht vragen."
    ],
    "vi": [
      "Đổi lượng tiêu thụ năm của mặt hàng cuối từ 700 lên 9.000. Giữ nguyên giá và xếp hạng lại.",
      "Mặt hàng giá thấp vẫn có thể cần theo dõi sát khi lượng tiêu thụ lớn."
    ]
  },
  "network": {
    "en": [
      "Shorten cutting by one day, reset, then shorten trims by one day. Compare delivery dates.",
      "Assembly waits for the slower branch. Saving time on the other branch may have no effect."
    ],
    "fr": [
      "Gagnez un jour sur la coupe, réinitialisez, puis gagnez un jour sur les accessoires. Comparez les dates de livraison.",
      "L’assemblage attend la branche la plus lente. Accélérer l’autre peut rester sans effet."
    ],
    "nl": [
      "Verkort eerst het knippen met één dag. Herstel de waarden en verkort de fournituren met één dag. Vergelijk de levertijden.",
      "Montage wacht op de traagste tak. De andere versnellen helpt dan niet."
    ],
    "vi": [
      "Rút ngắn khâu cắt một ngày, đặt lại rồi rút ngắn khâu chuẩn bị phụ liệu một ngày. So sánh thời điểm giao hàng.",
      "Khâu lắp ráp phải chờ nhánh chậm hơn. Rút ngắn nhánh còn lại có thể không thay đổi thời điểm giao."
    ]
  }
};
function studyGuide(key,lang,goal,escape){
  const steps=[goal,...guidedTasks[key][lang]];
  return '<div class="lab-brief">'+steps.map((step,i)=>
    '<div class="lab-step"><span class="lab-label">'+escape(guideLabels[lang][i])+'</span>'+escape(step)+'</div>'
  ).join('')+'</div>';
}
const defs={
forecast:{title:bi('Prévoir la demande','Forecast demand'),desc:bi('Déplacer la fenêtre du passé et comparer les erreurs sur les mêmes dates.','Move the historical window and compare errors on identical target dates.'),fields:[select('scenario','Jeu de données','Data set','trend',[['trend','Tendance','Trend'],['stable','Stable','Stable'],['season','Saisonnalité','Seasonality'],['step','Rupture de niveau','Level shift'],['july','DS · juillet','Exam · July'],['december','DS · décembre','Exam · December'],['custom','Mes données','My data']]),txt('values','Demandes : ancien → récent','Demand: oldest → newest','40 44 50 52 48 55 60 62'),range('window','Fenêtre SMA (périodes)','SMA window (periods)',3,1,12),txt('weights','Poids WMA : récent → ancien','WMA weights: newest → oldest','0.60 0.28 0.12'),range('alpha','Réactivité du niveau α','Level responsiveness α',.25,0,1,.05),range('beta','Réactivité de la pente β','Slope responsiveness β',.2,0,1,.05),num('seed','Graine aléatoire','Random seed',7,1,9999)],formula:'SMA = somme des n dernières demandes / n\nWMA = Σ wⱼ yₜ₋ⱼ₊₁ ; Σ wⱼ = 1\nFₜ₊₁ = Fₜ + α(yₜ − Fₜ)',question:bi('Une prévision plus élevée est-elle plus précise ? Pourquoi augmenter n rend-il la prévision moins réactive ?','Is a higher forecast more accurate? Why does a larger n make the forecast less responsive?'),note:bi('Les valeurs futures ne sont jamais utilisées. MAE et RMSE sont comparés sur les mêmes dates après initialisation. Un historique de trois valeurs ne permet pas de juger toutes les méthodes.','Future observations are never used. MAE and RMSE use common dates after initialisation. Three observations cannot assess all methods.')},
trend:{title:bi('Tendance et saisonnalité','Trend and seasonality'),desc:bi('Passer des observations à une pente ou à quatre indices saisonniers.','Turn observations into a slope or four seasonal indices.'),fields:[select('mode','Méthode','Method','trend',[['trend','Droite de tendance','Trend line'],['season','Indices trimestriels','Quarterly indices']]),txt('values','Série chronologique','Time series','12 14 16 18'),txt('quarters','Trimestres : année 1, année 2…','Quarters: year 1, year 2…','80 120 160 40 100 150 200 50'),num('annual','Prévision annuelle (unités)','Annual forecast (units)',600,0)],formula:'b = Σ(t − t̄)(y − ȳ) / Σ(t − t̄)² ; a = ȳ − b t̄\nSⱼ = moyenne des ratios yₐⱼ / moyenne de l’année a\nFⱼ = (prévision annuelle / 4) × Sⱼ',question:bi('Si le total annuel change, les indices saisonniers doivent-ils changer ?','Must seasonal indices change when the annual forecast changes?'),note:bi('R² mesure l’ajustement historique, pas la précision future ni une causalité. Les indices répartissent un total annuel donné séparément.','R² measures historical fit, not future accuracy or causality. Seasonal indices allocate an independently supplied annual total.')},
eoq:{title:bi('Quantité économique · EOQ / EPQ','Economic quantity · EOQ / EPQ'),desc:bi('Voir le compromis entre commandes fréquentes et stock moyen élevé.','See the trade-off between frequent orders and high average stock.'),fields:[select('mode','Modèle','Model','eoq',[['eoq','EOQ : réception instantanée','EOQ: instantaneous receipt'],['epq','EPQ : production progressive','EPQ: gradual production']]),num('D','Demande D (unités/an)','Demand D (units/year)',9800,1),num('K','Commande K (€/commande)','Ordering K (€/order)',150,.01,100000,.5),num('h','Détention h (€/unité/an)','Holding h (€/unit/year)',3,.01,10000,.1),num('pack','Multiple de lot (unités)','Pack multiple (units)',1,1,10000),num('p','Production EPQ p (unités/jour)','EPQ production p (units/day)',80,.01,100000),num('days','Jours ouvrés par an','Working days per year',250,1,365)],formula:'EOQ : Q* = √(2DK/h)\nC(Q) = KD/Q + hQ/2\nEPQ : Q* = √[2DK / (h(1 − d/p))] ; d = D/jours ; p > d',question:bi('Doubler D double-t-il Q* ? Comparer le coût des deux lots admissibles voisins.','Does doubling D double Q*? Compare the costs of the neighbouring feasible batches.'),note:bi('Demande déterministe, coûts constants. Le lot retenu minimise le coût parmi les multiples voisins. L’EPQ exige p > d, avec la même unité de temps.','Deterministic demand and constant costs. The selected batch minimises cost among neighbouring pack multiples. EPQ requires p > d with consistent time units.')},
safety:{title:bi('Stock de sécurité et service','Safety stock and service'),desc:bi('Simuler 12 000 délais de livraison pour comprendre σ√L et le seuil de commande.','Simulate 12,000 lead-time periods to understand σ√L and the reorder threshold.'),fields:[select('mode','Hypothèses','Assumptions','iid',[['iid','Jours indépendants, délai fixe','Independent days, fixed lead'],['ar','Jours corrélés AR(1)','AR(1) correlated days'],['variable','Délai aléatoire entier','Random integer lead']]),num('mu','Moyenne μ (unités/jour)','Mean μ (units/day)',68,0,10000),num('sd','Écart type σ (unités/jour)','Standard deviation σ (units/day)',4,0,1000),range('L','Délai L (jours)','Lead L (days)',3,1,20),range('service','Service de cycle cible','Target cycle service',.95,.51,.999,.001),range('rho','Corrélation ρ (mode AR)','Correlation ρ (AR mode)',.5,-.8,.9,.1),range('spread','Délai aléatoire : ± jours','Random lead: ± days',1,0,6),num('seed','Graine de simulation','Simulation seed',7,1,9999)],formula:'μL = Lμ ; σL = σ√L (jours indépendants)\nSS = zₚ σL ; R = ⌈μL + SS⌉\nDélai variable indépendant : Var(DL) = E[L]σ² + μ²Var(L)',question:bi('Que devient la couverture si les jours sont corrélés mais que l’on garde le seuil calculé sous indépendance ?','What happens to coverage when days are correlated but the independence-based threshold is retained?'),note:bi('Le service de cycle est P(demande pendant L ≤ R), pas le fill rate. Les demandes normales ne sont pas tronquées. Pour un délai aléatoire, l’approximation normale doit être confrontée à la simulation.','Cycle service is P(lead-time demand ≤ R), not fill rate. Normal demands are not truncated. With a random lead time, compare the normal approximation with simulation.')},
inventory:{title:bi('Faire fonctionner un stock','Operate an inventory system'),desc:bi('Suivre les réceptions, la position de stock et les unités servies immédiatement.','Track receipts, inventory position and units served immediately.'),fields:[range('Q','Lot Q (unités)','Batch Q (units)',632,1,1500),range('R','Seuil R (unités)','Threshold R (units)',209,0,800),range('L','Délai L (jours)','Lead L (days)',4,1,10),num('mu','Demande moyenne par jour','Mean daily demand',48,1,500),num('sd','Écart type journalier','Daily standard deviation',5,0,100),range('days','Horizon, dont 30 jours de chauffe','Horizon, including 30 warm-up days',180,60,365),num('seed','Graine commune aux comparaisons','Common seed for comparisons',7,1,9999)],formula:'Position = stock physique + commandes en cours − retard\nFill rate = unités servies immédiatement / demande totale\nStock net = stock initial + réceptions cumulées − demande cumulée',question:bi('Avec la même demande, augmenter Q supprime-t-il toujours les ruptures ? Tester aussi R.','For identical demand, does increasing Q always eliminate shortages? Also change R.'),note:bi('Contrôle quotidien : réception, traitement du retard, commande, demande. Une commande du début du jour t arrive au début du jour t+L. Demande normale arrondie et limitée à 0. Coûts : K=50 €, h=3 €/unité/an, 250 jours/an.','Daily review: receive, clear backlog, order, then demand. An order at the start of day t arrives at the start of t+L. Rounded normal demand clipped at zero. Costs: K=€50, h=€3/unit/year, 250 days/year.')},
production:{title:bi('Planifier la production','Plan production'),desc:bi('Comparer un plan constant à un plan qui suit la demande, sous contrainte de capacité.','Compare level and chase plans under a capacity constraint.'),fields:[txt('demand','Demandes par période','Demand by period','80 100 120 100'),num('level','Production constante','Level production',100,0),num('capacity','Capacité par période','Capacity per period',140,0),num('initial','Stock initial','Initial inventory',0,0),num('previous','Production précédente','Previous production',100,0),num('h','Coût par stock final et période','Cost per ending unit per period',1,0,1000,.1),num('k','Coût par unité de variation','Cost per unit of production change',2,0,1000,.1)],formula:'Iₜ = Iₜ₋₁ + Pₜ − Dₜ\nC = h ΣIₜ + k Σ|Pₜ − Pₜ₋₁|',question:bi('Un plan moins cher peut-il être retenu s’il dépasse la capacité ?','Can a cheaper plan be selected if it exceeds capacity?'),note:bi('Les plans non réalisables ne sont pas classés comme économiques. Le calcul ne comprend pas de coût de production unitaire, identique dans le cas étudié.','Infeasible plans are not ranked as economical. The calculation excludes per-unit production costs, identical for this example.')},
discount:{title:bi('Remises et coût total','Discounts and total cost'),desc:bi('Comparer les paliers de prix en comptant aussi achat, commande et détention.','Compare price tiers including purchasing, ordering and holding.'),fields:[num('D','Demande annuelle D','Annual demand D',5000,1),num('K','Coût par commande K (€)','Cost per order K (€)',49,.01,100000,.5),range('rate','Taux de détention annuel i','Annual holding rate i',.2,.01,.6,.01),txt('prices','Prix : Q<1000 ; 1000–1999 ; ≥2000','Prices: Q<1000; 1000–1999; ≥2000','5 4.8 4.75')],formula:'hⱼ = i cⱼ\nCT(Q) = D cⱼ + KD/Q + i cⱼ Q/2',question:bi('Pourquoi le prix unitaire le plus bas peut-il donner un coût total plus élevé ?','Why can the lowest unit price give a higher total cost?'),note:bi('Remise sur toutes les unités, pas une remise progressive. Vérifier la quantité admissible dans chaque palier avant de comparer les coûts annuels.','All-units discounts, not incremental discounts. Check the feasible quantity in each tier before comparing annual costs.')},
bullwhip:{title:bi('Propagation des commandes','Propagation of orders'),desc:bi('Observer comment une règle de commande transforme le signal de demande.','Observe how an ordering rule transforms the demand signal.'),fields:[select('shared','Prévision des acteurs','Actors’ forecasting','no',[['no','Commandes du client direct','Immediate customer orders'],['yes','Ventes finales partagées','Shared final sales']]),range('window','Fenêtre de prévision','Forecast window',3,1,15),range('lead','Délai dans la cible','Lead time in the target',3,0,10),range('noise','Bruit de la demande : σ','Demand noise: σ',5,0,30),range('step','Hausse au jour 61','Increase on day 61',15,0,80),num('seed','Graine des ventes finales','Final-sales seed',7,1,9999)],formula:'Cible = (L + 1) × prévision\nCommande = max(0, cible − position virtuelle)\nRatio = Var(commandes) / Var(ventes finales)',question:bi('Le partage des ventes réduit-il l’amplification pour tous les réglages ? Comparer à graine fixe.','Does sales sharing reduce amplification for every setting? Compare with a fixed seed.'),note:bi('Modèle de propagation de signaux, sans flux physique ni capacité. Les ratios sont calculés après 30 jours de chauffe et ne doivent pas être interprétés comme une garantie universelle.','Signal-propagation model without physical flows or capacity. Ratios are measured after 30 warm-up days and are not a universal guarantee.')},
sourcing:{title:bi('Choisir un fournisseur','Choose a supplier'),desc:bi('Séparer une exigence minimale de qualité d’un score compensatoire.','Separate a minimum quality requirement from a compensatory score.'),fields:[txt('weights','Poids : qualité, coût, délai','Weights: quality, cost, lead time','0.5 0.3 0.2'),txt('a','Notes A : qualité, coût, délai','Ratings A: quality, cost, lead time','4 5 3'),txt('b','Notes B : qualité, coût, délai','Ratings B: quality, cost, lead time','5 3 4'),range('minQuality','Note qualité minimale','Minimum quality rating',1,1,5)],formula:'Scoreᵢ = Σ wⱼ sᵢⱼ ; Σ wⱼ = 1\nAdmissible ⇔ qualité ≥ minimum',question:bi('Un bon prix peut-il compenser une qualité inférieure au minimum exigé ?','Can a good price offset quality below the required minimum?'),note:bi('Toutes les notes vont de 1 à 5 avec 5 = meilleur, y compris coût et délai. Les poids sont normalisés. La contrainte de qualité est appliquée avant le classement.','All ratings use 1 to 5 with 5 = best, including cost and lead time. Weights are normalised. Quality eligibility is checked before ranking.')},
abc:{title:bi('Classer les articles · ABC','Classify items · ABC'),desc:bi('Distinguer prix unitaire et valeur consommée sur une année.','Distinguish unit price from annual consumption value.'),fields:[txt('prices','Prix unitaires des articles','Unit prices of items','8 3 1'),txt('annual','Demandes annuelles correspondantes','Corresponding annual demand','900 700 700')],formula:'Valeur annuelleᵢ = prixᵢ × demande annuelleᵢ\nPartᵢ = valeurᵢ / Σ valeurs',question:bi('Un article peu coûteux peut-il appartenir à la classe A ?','Can a low-price item belong to class A?'),note:bi('Seuils 80 % et 95 %. L’article qui franchit un seuil reste dans la classe qu’il complète. La valeur annuelle ne représente pas la criticité technique.','Thresholds: 80% and 95%. An item crossing a threshold stays in the class it completes. Annual value is not technical criticality.')},
network:{title:bi('Opérations parallèles','Parallel operations'),desc:bi('Identifier ce qui bloque le démarrage de l’assemblage.','Identify what blocks the start of assembly.'),fields:[range('cutting','Coupe (jours)','Cutting (days)',2,0,10),range('trims','Accessoires (jours)','Trims (days)',3,0,10),range('assembly','Assemblage (jours)','Assembly (days)',1,0,10),range('delivery','Livraison (jours)','Delivery (days)',2,0,10)],formula:'Délai total = max(coupe, accessoires) + assemblage + livraison\nMarge d’une préparation = max(coupe, accessoires) − sa durée',question:bi('Réduire la coupe de 2 à 1 jour accélère-t-il la livraison ? Et les accessoires de 3 à 2 ?','Does reducing cutting from 2 to 1 day speed up delivery? What about trims from 3 to 2?'),note:bi('Les préparations commencent ensemble ; l’assemblage attend les deux. Aucune ressource partagée ni attente supplémentaire n’est modélisée.','Preparations start together; assembly waits for both. Shared resources and additional waiting are not modelled.')}
};
const colors=['#056974','#c05621','#355ca1','#85439d','#3e753a','#172b43'];
let selected='forecast',states={},checkpoint=null,last=null,lastParams=null,ctx,root;
const text=(fr,en)=>ctx?ctx.t(bi(fr,en)):en;
function parse(v){const a=String(v).trim().split(/[\s;,]+/).filter(Boolean).map(Number);if(!a.length||a.some(x=>!Number.isFinite(x)))throw Error(text('Utiliser des nombres séparés par des espaces, avec un point décimal.','Use space-separated numbers with a decimal point.'));return a;}
const fmt=(v,d=2)=>v==null?'—':typeof v==='boolean'?text(v?'Oui':'Non',v?'Yes':'No'):typeof v==='number'?(Number.isFinite(v)?new Intl.NumberFormat(({fr:'fr-FR',en:'en-GB',vi:'vi-VN',nl:'nl-NL'})[ctx?.lang]||'en-GB',{maximumFractionDigits:d}).format(v):'—'):String(v);
const pct=v=>v==null?'—':fmt(v*100,2)+' %';
function read(){let p={};defs[selected].fields.forEach(f=>{const e=root.querySelector('#sim-'+f.key);if(['number','range'].includes(f.type)){if(e.value.trim()===''||!Number.isFinite(Number(e.value))||e.validity.rangeUnderflow||e.validity.rangeOverflow)throw Error(text('Valeur hors plage : ','Value outside allowed range: ')+ctx.t(f.label));p[f.key]=Number(e.value);}else p[f.key]=e.value;});states[selected]=p;return p;}
function compute(p,module=selected){let a={...p},M=window.SCMModels;
 if(module==='forecast'){a.values=a.scenario==='july'?[15,16,19]:a.scenario==='december'?[25,28,30]:a.scenario==='custom'?parse(a.values):M.demandExample(a.scenario,a.seed,36);a.weights=parse(a.weights);}
 if(module==='trend')return a.mode==='season'?M.seasonality({values:parse(a.quarters),annual:a.annual}):M.trend({values:parse(a.values)});
 if(module==='safety'){a.rho=a.mode==='ar'?a.rho:0;a.spread=a.mode==='variable'?a.spread:0;}
 if(module==='production')a.demand=parse(a.demand);
 if(module==='discount'){const prices=parse(a.prices);if(prices.length!==3)throw Error(text('Saisir les trois prix des paliers.','Enter exactly three tier prices.'));a.prices=[[1,999,prices[0]],[1000,1999,prices[1]],[2000,null,prices[2]]];}
 if(module==='bullwhip')a.shared=a.shared==='yes';
 if(module==='sourcing')['weights','a','b'].forEach(k=>a[k]=parse(a[k]));
 if(module==='abc'){a.prices=parse(a.prices);a.annual=parse(a.annual);}
 return M[module](a);
}
function field(f){const E=ctx.escape,t=ctx.t,v=states[selected]?.[f.key]??f.value;let input;
 if(f.type==='select')input=`<select id="sim-${f.key}">${f.options.map(([key,fr,en])=>`<option value="${key}" ${String(v)===key?'selected':''}>${E(t(bi(fr,en)))}</option>`).join('')}</select>`;
 else if(f.type==='text')input=`<textarea id="sim-${f.key}" rows="2" spellcheck="false">${E(v)}</textarea>`;
 else input=`<input id="sim-${f.key}" type="${f.type}" min="${f.min}" max="${f.max}" step="${f.step}" value="${E(v)}">`;
 return `<div class="field" data-field="${f.key}"><div class="field-heading"><label for="sim-${f.key}">${E(t(f.label))}</label>${f.type==='range'?`<output class="range-value" for="sim-${f.key}" id="out-${f.key}">${f.key==='service'?pct(v):fmt(v,3)}</output>`:''}</div>${input}</div>`;
}
const labels={
 Qstar:bi('Lot théorique Q* (unités)','Theoretical Q* (units)'),Q:bi('Lot retenu Q (unités)','Selected Q (units)'),cost:bi('Coût annuel pertinent (€)','Relevant annual cost (€)'),ordering:bi('Commande (€/an)','Ordering (€/year)'),holding:bi('Détention (€/an)','Holding (€/year)'),frequency:bi('Commandes par an','Orders per year'),mean_stock:bi('Stock moyen (unités)','Mean inventory (units)'),SS:bi('Stock de sécurité (unités)','Safety stock (units)'),R:bi('Seuil continu (unités)','Continuous threshold (units)'),Rinteger:bi('Seuil entier R (unités)','Integer threshold R (units)'),sigma:bi('Écart type pendant L (unités)','Lead-time standard deviation (units)'),z:bi('Quantile unilatéral z','One-sided quantile z'),coverage:bi('Couverture simulée de R','Simulated coverage of R'),iid_coverage:bi('Couverture du seuil iid','Coverage of iid threshold'),fill_rate:bi('Fill rate immédiat','Immediate fill rate'),days_without_new_shortage:bi('Jours sans nouvelle rupture','Days with no new shortage'),end_backlog:bi('Retard final (unités)','Final backlog (units)'),holding_cost:bi('Détention après chauffe (€)','Holding after warmup (€)'),ordering_cost:bi('Commande après chauffe (€)','Ordering after warmup (€)'),total:bi('Délai total (jours)','Total time (days)'),cutting_float:bi('Marge coupe (jours)','Cutting float (days)'),trims_float:bi('Marge accessoires (jours)','Trims float (days)'),serial_total:bi('Durée si tout était séquentiel','Time if all tasks were sequential'),a:bi('Ordonnée a','Intercept a'),b:bi('Pente b (unités/période)','Slope b (units/period)'),R2:bi('Ajustement historique R²','Historical fit R²'),next:bi('Prévision suivante (unités)','Next forecast (units)'),sum_indices:bi('Somme des indices','Sum of indices'),sum_forecast:bi('Total prévu (unités)','Total forecast (units)'),level_cost:bi('Coût du plan constant (€)','Level-plan cost (€)'),chase_cost:bi('Coût du plan adapté (€)','Chase-plan cost (€)'),feasible_level:bi('Plan constant réalisable','Level plan feasible'),feasible_chase:bi('Plan adapté réalisable','Chase plan feasible'),price:bi('Prix retenu (€/unité)','Selected price (€/unit)'),scoreA:bi('Score fournisseur A / 5','Supplier A score / 5'),scoreB:bi('Score fournisseur B / 5','Supplier B score / 5'),eligibleA:bi('A admissible','A eligible'),eligibleB:bi('B admissible','B eligible'),selected:bi('Choix admissible','Eligible choice'),Naive:bi('Naïve','Naive'),SMA:bi('Moyenne mobile · SMA','Moving average · SMA'),WMA:bi('Moyenne pondérée · WMA','Weighted average · WMA'),SES:bi('Lissage simple · SES','Simple smoothing · SES'),Holt:bi('Holt (niveau + pente)','Holt (level + slope)'),Sales:bi('Ventes finales','Final sales'),Retail_orders:bi('Commandes détaillant','Retailer orders'),Factory_orders:bi('Commandes usine','Factory orders'),Supplier_orders:bi('Commandes fournisseur','Supplier orders'),Actual:bi('Demande observée','Observed demand'),Fitted:bi('Droite ajustée','Fitted line'),Ordering:bi('Commande','Ordering'),Holding:bi('Détention','Holding'),Total:bi('Coût total','Total cost'),On_hand:bi('Stock physique','On-hand stock'),Position:bi('Position de stock','Inventory position'),Backlog:bi('Retard','Backlog'),Demand:bi('Demande','Demand'),Level_production:bi('Production constante','Level production'),Chase_production:bi('Production adaptée','Chase production'),Capacity:bi('Capacité','Capacity'),Annual_value:bi('Valeur annuelle','Annual value'),Cumulative:bi('Part cumulée','Cumulative share'),Seasonal_index:bi('Indice saisonnier','Seasonal index'),Forecast:bi('Prévision','Forecast'),Price:bi('Prix unitaire','Unit price'),Method:bi('Méthode','Method'),Bias:bi('Biais','Bias'),Period:bi('Période','Period'),Day:bi('Jour','Day'),Received:bi('Réception','Received'),Order:bi('Commande','Order'),Lots:bi('Nombre de lots','Number of lots'),Served_now:bi('Servi immédiatement','Served immediately'),New_shortage:bi('Nouvelle rupture','New shortage'),Net:bi('Stock net','Net inventory'),Pipeline:bi('En commande','On order'),Holding_cost:bi('Coût de détention','Holding cost'),Order_cost:bi('Coût de commande','Ordering cost'),Year:bi('Année','Year'),Quarter:bi('Trimestre','Quarter'),Year_mean:bi('Moyenne de l’année','Year mean'),Ratio:bi('Ratio','Ratio'),Purchase:bi('Achat annuel','Annual purchasing'),Stage:bi('Acteur','Stage'),Variance:bi('Variance','Variance'),Ratio_to_sales:bi('Ratio par rapport aux ventes','Ratio relative to sales'),Weight:bi('Poids normalisé','Normalised weight'),Criterion:bi('Critère','Criterion'),Contribution_A:bi('Contribution A','Contribution A'),Contribution_B:bi('Contribution B','Contribution B'),Item:bi('Article','Item'),Annual_demand:bi('Demande annuelle','Annual demand'),Value:bi('Valeur annuelle','Annual value'),Share:bi('Part','Share'),Class:bi('Classe','Class'),Task:bi('Tâche','Task'),Start:bi('Début','Start'),Duration:bi('Durée','Duration'),Finish:bi('Fin','Finish'),Float:bi('Marge','Float'),Critical:bi('Critique','Critical'),Level_inventory:bi('Stock du plan constant','Level-plan inventory'),Chase_inventory:bi('Stock du plan adapté','Chase-plan inventory')};
Object.assign(labels, {
 Cutting:bi('Coupe','Cutting'), Trims:bi('Accessoires','Trims'), Assembly:bi('Assemblage','Assembly'), Delivery:bi('Livraison','Delivery'),
 Selected:bi('Retenu','Selected'), Count:bi('Nombre','Count'), Low:bi('Minimum','Low'), High:bi('Maximum','High'),
 product:bi('produit','product'), fitted:bi('ajustement','fitted'), time_squared:bi('temps au carré','time squared'),
 t_centered:bi('t centré','t centered'), y_centered:bi('y centré','y centered'),
 low:bi('minimum','low'), high:bi('maximum','high'), count:bi('effectif','count'), midpoint:bi('milieu','midpoint')
});
function nice(k){if(k.startsWith('Price '))return text('Prix','Price')+' '+fmt(Number(k.slice(6)),4);if(k==='total'&&selected==='abc')return text('Valeur annuelle totale (€)','Total annual value (€)');if(k==='cost'&&selected==='discount')return text('Coût annuel total (€)','Total annual cost (€)');if(['A','B','C'].includes(k)&&selected==='abc')return text('Articles de classe ','Class ')+k+(ctx.lang==='en'?' items':'');return ctx.t(labels[k]||bi(k.replaceAll('_',' '),k.replaceAll('_',' ')));}
const percentKeys=['coverage','iid_coverage','fill_rate','days_without_new_shortage'];
function metricValue(key,value){if(value===null&&['level_cost','chase_cost'].includes(key))return text('Non réalisable','Infeasible');if(value===null&&key==='selected')return text('Aucun admissible','None eligible');return percentKeys.includes(key)?pct(value):fmt(value);}
function metrics(r){let a=r.metrics||[];if(selected==='forecast')a=Object.entries(r.next||{}).map(([key,value])=>({key,value}));return `<div class="metrics">${a.map(({key,value})=>`<div class="metric"><span class="metric-label">${ctx.escape(selected==='bullwhip'?nice(key)+' / '+text('ventes','sales'):nice(key))}</span><span class="metric-value">${ctx.escape(metricValue(key,value))}</span></div>`).join('')}</div>`;}
function chart(series,title,xLabel='',yLabel='',xLabels=[],kind='line'){
 const E=ctx.escape;series=series.filter(s=>Array.isArray(s.values)&&s.values.some(v=>Number.isFinite(v)));if(!series.length)return `<p class="muted">${text('Aucune valeur définie pour ce graphique.','No defined values for this chart.')}</p>`;
 const values=series.flatMap(s=>s.values).filter(Number.isFinite),n=Math.max(...series.map(s=>s.values.length)),categories=kind==='bar';
 const labels=xLabels.length===n?xLabels:Array.from({length:n},(_,i)=>i+1),numeric=labels.every(Number.isFinite),min=Math.min(...values),max=Math.max(...values),pad=Math.max((max-min)*.1,Math.abs(max)*.025,.01);
 const lo=categories?Math.min(0,min-pad):min-pad,hi=Math.max(lo+.01,max+pad),W=920,H=350,L=82,R=25,T=22,B=67;
 const xmin=numeric?Math.min(...labels):0,xmax=numeric?Math.max(...labels):n-1;
 const x=i=>categories?L+(i+.5)*(W-L-R)/n:L+(numeric?labels[i]-xmin:i)*(W-L-R)/Math.max(1e-12,numeric?xmax-xmin:n-1),y=v=>T+(hi-v)*(H-T-B)/(hi-lo);
 let grid='';for(let i=0;i<=4;i++){const v=lo+(hi-lo)*i/4,yy=y(v);grid+=`<line x1="${L}" y1="${yy}" x2="${W-R}" y2="${yy}" stroke="#dce5ed"/><text x="${L-10}" y="${yy+4}" text-anchor="end">${E(fmt(v,2))}</text>`;}
 const ticks=Array.from(new Set(Array.from({length:Math.min(categories?10:7,n)},(_,i)=>Math.round(i*(n-1)/Math.max(1,Math.min(categories?10:7,n)-1)))));
 ticks.forEach(i=>{const label=typeof labels[i]==='number'?fmt(labels[i],2):String(labels[i]);grid+=`<text x="${x(i)}" y="${H-B+26}" text-anchor="middle">${E(label.length>18?label.slice(0,17)+'…':label)}</text>`;});
 const paths=series.map((s,j)=>{const colour=colors[j%colors.length],name=nice(s.name);if(categories){const group=(W-L-R)/n,bw=Math.min(110,group*.76/series.length);return `<g data-series="${j}">${s.values.map((v,i)=>Number.isFinite(v)?`<rect x="${x(i)+(j-series.length/2)*bw}" y="${Math.min(y(v),y(0))}" width="${Math.max(1,bw-2)}" height="${Math.max(.8,Math.abs(y(v)-y(0)))}" rx="3" fill="${colour}"><title>${E(name)} · ${E(labels[i])}: ${E(fmt(v,4))}</title></rect>`:'').join('')}</g>`;}
 let d='',open=false;for(let i=0;i<s.values.length;i++){const v=s.values[i];if(!Number.isFinite(v)){open=false;continue;}d+=(open?'L':'M')+x(i).toFixed(2)+','+y(v).toFixed(2)+' ';open=true;}
 return `<g data-series="${j}"><path d="${d}" fill="none" stroke="${colour}" stroke-width="${j?2.5:3}" ${j>3?'stroke-dasharray="7 4"':''}/>${s.values.length<150?s.values.map((v,i)=>Number.isFinite(v)?`<circle cx="${x(i)}" cy="${y(v)}" r="3" fill="${colour}"><title>${E(name)} · ${E(labels[i])} : ${E(fmt(v,4))}</title></circle>`:'').join(''):''}</g>`;
 }).join('');
 return `<div class="sim-figure"><h4>${E(title)}</h4><div class="chart-legend">${series.map((s,j)=>`<button class="legend-item" data-toggle-series="${j}" aria-pressed="true"><span class="legend-swatch" style="background:${colors[j%colors.length]}"></span>${E(nice(s.name))}</button>`).join('')}</div><div class="chart-wrap"><svg class="chart" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${E(title)}"><title>${E(title)}</title><desc>${E(series.map(s=>nice(s.name)).join(', '))}. ${E(text('Les valeurs exactes se trouvent dans le tableau.','Exact values are available in the table.'))}</desc><g style="font:14px Arial,sans-serif;fill:#243c51">${grid}${paths}<text x="${(W+L)/2}" y="${H-8}" text-anchor="middle">${E(xLabel||text('Période','Period'))}</text><text transform="translate(19 ${H/2}) rotate(-90)" text-anchor="middle">${E(yLabel||text('Unités','Units'))}</text></g></svg></div></div>`;
}
function table(rows){if(!rows?.length)return `<p class="muted">${text('Aucun résultat tabulaire.','No table available.')}</p>`;const keys=Object.keys(rows[0]).filter(k=>rows[0][k]===null||!Array.isArray(rows[0][k])&&typeof rows[0][k]!=='object');return `<div class="table-wrap"><table><thead><tr>${keys.map(k=>`<th scope="col">${ctx.escape(nice(k))}</th>`).join('')}</tr></thead><tbody>${rows.slice(0,500).map(row=>`<tr>${keys.map(k=>`<td>${ctx.escape(['Share','Cumulative','Weight'].includes(k)?pct(row[k]):typeof row[k]==='string'&&labels[row[k]]?nice(row[k]):fmt(row[k],4))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${rows.length>500?`<p class="small">${text('500 lignes affichées. Le CSV contient toutes les lignes.','500 rows shown. The CSV contains every row.')}</p>`:''}`;}
function gantt(r){const E=ctx.escape,left=220,width=630,total=r.total,scale=width/Math.max(1,total),names={Cutting:text('Coupe','Cutting'),Trims:text('Accessoires','Trims'),Assembly:text('Assemblage','Assembly'),Delivery:text('Livraison','Delivery')};return `<div class="sim-figure"><h4>${text('Chemin critique : orange · marge : vert','Critical path: orange · float: green')}</h4><div class="chart-wrap"><svg class="chart" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 310" role="img" aria-label="${text('Diagramme de Gantt des opérations','Gantt chart of operations')}"><title>${text('Les préparations sont parallèles','Preparation operations are parallel')}</title><g style="font:14px Arial,sans-serif;fill:#243c51">${r.rows.map((row,i)=>`<text x="200" y="${49+i*52}" text-anchor="end">${E(names[row.Task])}</text><rect x="${left+row.Start*scale}" y="${28+i*52}" width="${Math.max(1,row.Duration*scale)}" height="32" rx="4" fill="${row.Critical?'#bb5827':'#0a6c75'}"><title>${E(names[row.Task])} : ${fmt(row.Start)} → ${fmt(row.Finish)}, ${text('marge','float')} ${fmt(row.Float)}</title></rect>${row.Duration*scale>45?`<text x="${left+(row.Start+row.Duration/2)*scale}" y="${49+i*52}" text-anchor="middle" style="fill:white">${fmt(row.Duration)} ${({fr:'j',en:'d',vi:'ngày',nl:'d'})[ctx.lang]}</text>`:`<text x="${left+row.Finish*scale+8}" y="${49+i*52}">${fmt(row.Duration)} ${({fr:'j',en:'d',vi:'ngày',nl:'d'})[ctx.lang]}</text>`}`).join('')}${Array.from({length:6},(_,i)=>{const val=total*i/5;return `<text x="${left+width*i/5}" y="267" text-anchor="middle">${fmt(val,1)}</text>`;}).join('')}<text x="535" y="300" text-anchor="middle">${text('Temps écoulé (jours)','Elapsed time (days)')}</text></g></svg></div></div>`;}
function histogram(r){
 if(r.sigma===0)return `<div class="alert">${text('Demande déterministe : chaque délai contient exactement','Deterministic demand: every lead-time period contains exactly')} ${fmt(r.mean)} ${text('unités. Le seuil ne nécessite aucun stock de sécurité.','units. No safety stock is required.')}</div>`+chart([{name:'Count',values:[r.n]}],text('Expériences identiques','Identical experiments'),text('Demande pendant L (unités)','Lead-time demand (units)'),text('Nombre d’expériences','Number of experiments'),[r.mean],'bar');
 const bins=r.histogram,E=ctx.escape,max=Math.max(...bins.map(b=>b.count),1),left=82,right=25,W=920,H=360,T=25,B=65,lo=Math.min(bins[0].low,r.iid_R,r.Rinteger),hi=Math.max(bins.at(-1).high,r.iid_R,r.Rinteger),x=v=>left+(v-lo)/(hi-lo)*(W-left-right),y=v=>H-B-v/max*(H-T-B);
 let grid='';for(let i=0;i<=4;i++){const v=max*i/4;grid+=`<line x1="${left}" y1="${y(v)}" x2="${W-right}" y2="${y(v)}" stroke="#dce5ed"/><text x="${left-10}" y="${y(v)+5}" text-anchor="end">${fmt(v,0)}</text>`;}
 for(let i=0;i<6;i++){const v=lo+(hi-lo)*i/5;grid+=`<text x="${x(v)}" y="${H-B+28}" text-anchor="middle">${fmt(v,1)}</text>`;}
 const bars=bins.map(b=>`<rect x="${x(b.low)}" y="${y(b.count)}" width="${Math.max(1,x(b.high)-x(b.low)-1)}" height="${H-B-y(b.count)}" fill="#167780"><title>${fmt(b.low,2)}–${fmt(b.high,2)}: ${b.count}</title></rect>`).join('');
 const thresholds=[{value:r.Rinteger,name:'R',color:'#bd5724'},...(r.iid_R!==r.Rinteger?[{value:r.iid_R,name:text('R sous indépendance','R under independence'),color:'#6554a4'}]:[])];
 return `<div class="sim-figure"><h4>${text('Demande totale pendant le délai','Total lead-time demand')}</h4><div class="chart-legend"><span class="legend-item"><span class="legend-swatch" style="background:#167780"></span>${fmt(r.n,0)} ${text('expériences','experiments')}</span>${thresholds.map(th=>`<span class="legend-item"><span class="legend-swatch" style="background:${th.color}"></span>${E(th.name)} = ${fmt(th.value)}</span>`).join('')}</div><div class="chart-wrap"><svg class="chart" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${text('Distribution simulée et seuils de commande','Simulated distribution and reorder thresholds')}"><title>${text('Distribution simulée de la demande pendant L','Simulated distribution of lead-time demand')}</title><g style="font:14px Arial,sans-serif;fill:#243c51">${grid}${bars}${thresholds.map(th=>`<line x1="${x(th.value)}" y1="${T}" x2="${x(th.value)}" y2="${H-B}" stroke="${th.color}" stroke-width="3" stroke-dasharray="6 3"/>`).join('')}<text x="${W/2}" y="${H-8}" text-anchor="middle">${text('Demande totale pendant L (unités)','Total demand during L (units)')}</text><text transform="translate(20 ${H/2}) rotate(-90)" text-anchor="middle">${text('Nombre d’expériences','Number of experiments')}</text></g></svg></div></div>`;
}
function figures(r,p){const title=ctx.t(defs[selected].title),units=text('Unités','Units'),period=text('Période','Period');
 if(selected==='network')return gantt(r);
 if(selected==='safety')return histogram(r);
 if(selected==='trend'&&p.mode==='season')return chart([r.series[0]],text('Indices saisonniers · moyenne = 1','Seasonal indices · mean = 1'),text('Trimestre','Quarter'),text('Indice sans unité','Dimensionless index'),r.labels,'bar')+chart([r.series[1]],text('Répartition de la prévision annuelle','Allocation of the annual forecast'),text('Trimestre','Quarter'),units,r.labels,'bar');
 if(selected==='eoq')return chart(r.series,text('Coût annuel en fonction du lot','Annual cost against batch size'),text('Quantité Q (unités)','Quantity Q (units)'),text('Coût (€/an)','Cost (€/year)'),r.labels)+chart([{name:'On_hand',values:r.stock_profile.map(d=>d.stock)}],text('Trois cycles au lot retenu','Three cycles at the selected batch'),text('Temps (jours ouvrés)','Time (working days)'),units,r.stock_profile.map(d=>d.t));
 if(selected==='discount')return chart(r.series,title,text('Quantité Q (unités)','Quantity Q (units)'),text('Coût total (€/an)','Total cost (€/year)'),r.labels);
 if(selected==='inventory')return chart(r.series.filter(s=>['On_hand','Position'].includes(s.name)),title,text('Jour','Day'),units,r.labels)+chart(r.series.filter(s=>s.name==='Backlog'),text('Retard cumulé restant à servir','Outstanding backlog'),text('Jour','Day'),units,r.labels);
 if(selected==='bullwhip')return chart(r.series,title,text('Jour','Day'),units,r.labels)+chart([{name:'Ratio_to_sales',values:r.comparison.map(v=>v.Ratio_to_sales)}],text('Amplification après 30 jours de chauffe','Amplification after 30 warmup days'),text('Acteur','Stage'),text('Ratio de variances','Variance ratio'),r.comparison.map(v=>nice(v.Stage)),'bar');
 if(selected==='sourcing')return chart(r.series,title,text('Critère','Criterion'),text('Note : 5 = meilleur','Rating: 5 = best'),r.labels.map((v,i)=>[text('Qualité','Quality'),text('Coût','Cost'),text('Délai','Lead time')][i]||v),'bar');
 if(selected==='abc')return chart([r.series[0]],text('Valeur annuelle par article','Annual value by item'),text('Article','Item'),text('Valeur (€/an)','Value (€/year)'),r.labels,'bar')+chart([{name:'Cumulative',values:r.rows.map(v=>100*v.Cumulative)}],text('Part cumulée de la valeur','Cumulative share of value'),text('Article','Item'),text('Part cumulée (%)','Cumulative share (%)'),r.labels,'bar');
 if(selected==='production')return chart(r.series,title,period,units,r.labels)+chart(['Level_inventory','Chase_inventory'].map(name=>({name,values:r.rows.map(v=>v[name])})),text('Stock net de chaque plan','Net inventory of each plan'),period,units,r.labels);
 return chart(r.series,title,period,units,r.labels);
}
// The formulas in defs are the original French source. Keep model parameters unchanged.
const localizedFormulas = {
 forecast:['SMA = sum of the last n demands / n','SMA = tổng n nhu cầu gần nhất / n','SMA = som van de laatste n vraagwaarden / n'],
 trend:['Sⱼ = mean of ratios yₐⱼ / mean for year a\nFⱼ = (annual forecast / 4) × Sⱼ','Sⱼ = trung bình các tỷ số yₐⱼ / trung bình năm a\nFⱼ = (dự báo năm / 4) × Sⱼ','Sⱼ = gemiddelde van verhoudingen yₐⱼ / gemiddelde van jaar a\nFⱼ = (jaarprognose / 4) × Sⱼ'],
 safety:['independent days\nIndependent variable lead time','các ngày độc lập\nThời gian giao biến động độc lập','onafhankelijke dagen\nOnafhankelijke variabele levertijd'],
 inventory:['Position = on-hand stock + outstanding orders − backlog\nFill rate = units served immediately / total demand\nNet stock = initial stock + cumulative receipts − cumulative demand','Vị thế = tồn kho thực có + đơn đang về − tồn đọng\nTỷ lệ đáp ứng ngay = số đơn vị đáp ứng ngay / tổng nhu cầu\nTồn kho ròng = tồn đầu + tổng nhập − tổng nhu cầu','Positie = fysieke voorraad + openstaande bestellingen − achterstand\nDirect geleverde fractie = direct geleverde eenheden / totale vraag\nNettovoorraad = beginvoorraad + cumulatieve ontvangsten − cumulatieve vraag'],
 bullwhip:['Target = (L + 1) × forecast\nOrder = max(0, target − virtual position)\nRatio = Var(orders) / Var(final sales)','Mục tiêu = (L + 1) × dự báo\nĐơn hàng = max(0, mục tiêu − vị thế ảo)\nTỷ số = Var(đơn hàng) / Var(doanh số cuối)','Doel = (L + 1) × voorspelling\nBestelling = max(0, doel − virtuele positie)\nVerhouding = Var(bestellingen) / Var(eindverkopen)'],
 sourcing:['Eligible ⇔ quality ≥ minimum','Đủ điều kiện ⇔ chất lượng ≥ tối thiểu','Toelaatbaar ⇔ kwaliteit ≥ minimum'],
 abc:['Annual valueᵢ = priceᵢ × annual demandᵢ\nShareᵢ = valueᵢ / Σ values','Giá trị nămᵢ = giáᵢ × nhu cầu nămᵢ\nTỷ trọngᵢ = giá trịᵢ / Σ giá trị','Jaarwaardeᵢ = prijsᵢ × jaarvraagᵢ\nAandeelᵢ = waardeᵢ / Σ waarden'],
 network:['Total time = max(cutting, trims) + assembly + delivery\nPreparation float = max(cutting, trims) − its duration','Tổng thời gian = max(cắt, phụ liệu) + lắp ráp + giao hàng\nDự trữ thời gian chuẩn bị = max(cắt, phụ liệu) − thời lượng khâu đó','Totale tijd = max(snijden, fournituren) + assemblage + levering\nSpeling voorbereiding = max(snijden, fournituren) − eigen duur']
};
function formulaFor(id){
 const source=defs[id].formula;
 if(ctx.lang==='fr')return source;
 const localized=localizedFormulas[id]?.[['en','vi','nl'].indexOf(ctx.lang)];
 if(id==='forecast')return localized+source.slice(source.indexOf('\n'));
 if(id==='trend'||id==='sourcing')return source.split('\n')[0]+'\n'+localized;
 if(id==='eoq')return source.replace('jours',text('jours','days'));
 if(id==='safety'){const [days,lead]=localized.split('\n');return source.replace('jours indépendants',days).replace('Délai variable indépendant',lead);}
 return localized??source;
}
function steps(r,p){const E=ctx.escape;let rows=[];
 if(selected==='forecast'){const vals=r.rows.filter(v=>v.Actual!==null).map(v=>v.Actual),weights=r.weights;rows=[`SMA = (${vals.slice(-p.window).map(v=>fmt(v)).join(' + ')}) / ${p.window} = ${fmt(r.next.SMA,4)}`,`WMA = ${weights.map((w,i)=>`${fmt(w,4)} × ${fmt(vals.at(-1-i),2)}`).join(' + ')} = ${fmt(r.next.WMA,4)}`,text('Erreur e = demande observée − prévision. MAE = moyenne de |e| ; RMSE = √moyenne(e²).','Error e = observed demand − forecast. MAE = mean |e|; RMSE = √mean(e²).')];}
 if(selected==='trend')rows=p.mode==='season'?[`${text('Moyennes annuelles','Year means')} : ${r.year_means.map(v=>fmt(v)).join(' ; ')}`,`${text('Indices = moyennes des ratios par trimestre','Indices = average ratios for each quarter')} : ${r.indices.map(v=>fmt(v,4)).join(' ; ')}`,`${text('Prévision trimestrielle','Quarterly forecast')} = ${fmt(p.annual)} / 4 × Sⱼ → ${r.forecast.map(v=>fmt(v)).join(' ; ')}`,`ΣSⱼ = ${fmt(r.sum_indices)} ; ΣFⱼ = ${fmt(r.sum_forecast)}`]:[`b = ${fmt(r.numerator,4)} / ${fmt(r.denominator,4)} = ${fmt(r.b,4)}`,`a = ${fmt(r.ybar,4)} − ${fmt(r.b,4)} × ${fmt(r.tbar,4)} = ${fmt(r.a,4)}`,`F(${r.rows.length+1}) = ${fmt(r.a,4)} + ${fmt(r.b,4)} × ${r.rows.length+1} = ${fmt(r.next,4)}`];
 if(selected==='eoq')rows=[`d = ${p.D} / ${p.days} = ${fmt(r.daily,4)} ${text('unités/jour','units/day')}`,`${p.mode==='epq'?'EPQ':'EOQ'} : Q* = √[2 × ${p.D} × ${p.K} / (${p.h}${p.mode==='epq'?` × (1 − ${fmt(r.daily,4)}/${p.p})`:''})] = ${fmt(r.Qstar,4)}`,`${text('Lots admissibles à comparer','Feasible batches to compare')} : ${r.candidates.join(' ; ')} → Q = ${r.Q}`,`KD/Q = ${fmt(r.ordering)} € ; h × ${text('stock moyen','mean stock')} = ${fmt(r.holding)} €`,text('La racine carrée porte sur toute la fraction. Les deux coûts utilisent la même année.','The square root covers the entire fraction. Both costs use the same year.')];
 if(selected==='safety')rows=[`μL = ${p.L} × ${p.mu} = ${fmt(r.mean)}`,p.mode==='iid'?`σL = ${p.sd} × √${p.L} = ${fmt(r.sigma,5)}`:p.mode==='ar'?`σL² = σ²[L + 2Σₖ₌₁ᴸ⁻¹ (L−k)ρᵏ] = ${fmt(r.sigma**2,5)} ; σL = ${fmt(r.sigma,5)}`:`Var(L) = s(s+1)/3 = ${fmt(r.lead_variance,4)} ; σL² = ${p.L} × ${p.sd}² + ${p.mu}² × ${fmt(r.lead_variance,4)} = ${fmt(r.sigma**2,4)}`,`SS = z × σL = ${fmt(r.z,5)} × ${fmt(r.sigma,5)} = ${fmt(r.SS,5)}`,`R = ⌈${fmt(r.mean)} + ${fmt(r.SS,5)}⌉ = ${r.Rinteger}`,text('Arrondir R à l’entier supérieur à la fin du calcul. Le quantile à 95 % vaut 1,64485, pas 1,96.','Round R upward only at the end. The 95% one-sided quantile is 1.64485, not 1.96.')];
 if(selected==='inventory'){const scored=r.rows.slice(r.warmup),served=scored.reduce((s,v)=>s+v.Served_now,0),demand=scored.reduce((s,v)=>s+v.Demand,0);rows=[`${text('Période évaluée','Scored period')}: ${r.warmup+1}–${r.rows.length} (${r.scored_days} ${text('jours','days')})`,`${text('Taux de service immédiat','Fill rate')} = ${fmt(served)} / ${fmt(demand)} = ${pct(r.fill_rate)}`,`${text('Dernier jour','Last day')}: ${text('stock net','net stock')} = ${fmt(r.rows.at(-1).On_hand)} − ${fmt(r.end_backlog)} = ${fmt(r.rows.at(-1).Net)}`,text('Le paiement des commandes et le coût de stockage sont calculés sur les jours évalués. Les commandes en transit sont prises en compte dans la position.','Ordering and holding costs are measured on scored days. Outstanding orders are included in inventory position.')];}
 if(selected==='production')rows=['level','chase'].map(key=>{const plan=r[key];return `${key==='level'?text('Plan constant','Level plan'):text('Plan adapté','Chase plan')} : ${text('détention','holding')} ${fmt(plan.holding)} € + ${text('variation','changes')} ${fmt(plan.changes)} € ; ${text('capacité respectée','capacity respected')} = ${fmt(plan.capacity_ok)} ; ${text('sans rupture','no shortage')} = ${fmt(plan.no_shortage)} → ${plan.feasible?fmt(plan.cost)+' €':text('non réalisable','infeasible')}`;});
 if(selected==='discount')rows=r.rows.map(v=>`c = ${fmt(v.Price)} ; h = ${fmt(p.rate)} × ${fmt(v.Price)} = ${fmt(v.h)} ; Q = ${v.Q} → CT = ${fmt(v.Purchase)} + ${fmt(v.Ordering)} + ${fmt(v.Holding)} = ${fmt(v.Total)} €`);
 if(selected==='sourcing')rows=[`Σw = 1 ; w = (${r.weights.map(v=>fmt(v,4)).join(' ; ')})`,`A : ${r.rows.map(v=>`${fmt(v.Weight)} × ${fmt(v.A)}`).join(' + ')} = ${fmt(r.scoreA,4)}`,`B : ${r.rows.map(v=>`${fmt(v.Weight)} × ${fmt(v.B)}`).join(' + ')} = ${fmt(r.scoreB,4)}`,`${text('Après la contrainte qualité, choix','After the quality constraint, choice')}: ${r.selected||text('aucun fournisseur admissible','no eligible supplier')}`];
 if(selected==='abc')rows=r.rows.map(v=>`${v.Item}: ${fmt(v.Price)} × ${fmt(v.Annual_demand)} = ${fmt(v.Value)} ; ${text('part','share')} ${pct(v.Share)} ; ${text('cumul','cumulative')} ${pct(v.Cumulative)} → ${v.Class}`);
 if(selected==='bullwhip')rows=r.comparison.map(v=>`${nice(v.Stage)}: Var = ${fmt(v.Variance,4)} ; Var / Var(${text('ventes','sales')}) = ${fmt(v.Ratio_to_sales,4)}`);
 if(selected==='network')rows=[`max(${p.cutting}, ${p.trims}) = ${r.ready}`,`${r.ready} + ${p.assembly} + ${p.delivery} = ${r.total}`,text('La somme des deux préparations compterait deux fois le temps où elles se déroulent ensemble.','Adding the two preparations would double-count the time when they run together.')];
 return `<div class="formula">${E(formulaFor(selected)).replaceAll('\n','<br>')}</div><ol class="steps">${rows.map(s=>`<li>${E(s)}</li>`).join('')}</ol>`;
}
function diagnostics(r,p){let s='';
 if(selected==='forecast'&&!r.comparison[0].N)s+=`<div class="alert">${text('Aucune date commune ne permet de comparer toutes les méthodes. Une prévision peut être calculée, mais sa précision ne peut pas être déduite de ce seul exemple.','No common target dates are available to compare every method. A forecast can be calculated, but its accuracy cannot be inferred from this example alone.')}</div>`;
 if(selected==='trend'&&p.mode==='trend'&&r.R2===null)s+=`<div class="alert">${text('R² est indéfini car les demandes observées sont constantes.','R² is undefined because observed demand is constant.')}</div>`;
 if(selected==='safety'){
  s+=`<p>${text('Couverture de R et intervalle de Wilson à 95 %','Coverage of R and 95% Wilson interval')} : <strong>${pct(r.coverage)}</strong> [${pct(r.CI[0])} ; ${pct(r.CI[1])}]. ${text('Cet intervalle mesure seulement l’incertitude Monte Carlo, pas celle des paramètres.','This interval measures Monte Carlo uncertainty only, not uncertainty in model parameters.')}</p>`;
  if(p.mode!=='iid')s+=`<div class="alert">${text('Si l’on conserve la formule iid','If the iid formula is retained')}: R = ${r.iid_R} → ${text('couverture','coverage')} ${pct(r.iid_coverage)}. ${text('Avec les hypothèses actuelles','Under the current assumptions')}: R = ${r.Rinteger} → ${pct(r.coverage)}.</div>`;
  if(p.mode==='variable')s+=`<div class="alert">${text('Le délai uniforme discret mélange plusieurs distributions : le seuil issu de la normale est une approximation. Comparer sa couverture au niveau demandé.','A discrete uniform lead time mixes several distributions: the normal-based threshold is an approximation. Compare its coverage with the requested target.')}</div>`;
  if(r.negative_daily_fraction>0)s+=`<div class="alert error">${pct(r.negative_daily_fraction)} ${text('des demandes journalières simulées sont négatives. La loi normale devient peu adaptée à ces paramètres. Les valeurs restent non tronquées pour montrer la limite du modèle.','of simulated daily demands are negative. The normal model becomes poorly suited to these parameters. Values remain untruncated to expose this model limitation.')}</div>`;
 }
 if(selected==='production'&&(!r.level.feasible||!r.chase.feasible))s+=`<div class="alert error">${text('Un plan dépassant la capacité ou présentant un stock négatif n’a pas de coût total admissible. Modifier capacité, production ou stock initial.','A plan exceeding capacity or producing negative inventory has no feasible total cost. Adjust capacity, production or initial stock.')}</div>`;
 if(selected==='bullwhip'&&r.comparison[0].Ratio_to_sales===null)s+=`<div class="alert">${text('La variance des ventes est nulle : le ratio d’amplification est indéfini.','Sales variance is zero: the amplification ratio is undefined.')}</div>`;
 return s;
}
// Model validation errors carry both source languages. Translate them only for display.
function parameterError(message){
 if(!['vi','nl'].includes(ctx.lang)) return message;
 const match=message.match(/: de (\d+) à 10000 valeurs/);
 if(match)return ctx.lang==='vi'?'Cần từ '+match[1]+' đến 10000 giá trị.':'Voer '+match[1]+' tot 10000 waarden in.';
 const tail=message.split(' / ').at(-1);
 if(!words[tail])return message;
 const raw=message.includes(': ')?message.split(': ')[0].split(' / ').at(-1):'';
 const field=defs[selected].fields.find(f=>f.key===raw);
 return (raw&&raw!=='spread < L '?(field?ctx.t(field.label):text(raw,raw))+' · ':'')+text(tail,tail);
}
function show(){const out=root.querySelector('#sim-results'),t=ctx.t,E=ctx.escape;try{
 const p=read(),r=compute(p);last=r;lastParams=p;
 let compare='';if(checkpoint&&checkpoint.module===selected){const a=Object.fromEntries(checkpoint.result.metrics.map(x=>[x.key,x.value]));compare=`<div class="card"><h3>${text('Comparer au scénario A mémorisé','Compare with saved scenario A')}</h3>${table(r.metrics.map(({key,value})=>({[text('Indicateur','Metric')]:nice(key),A:metricValue(key,a[key]),B:metricValue(key,value)})))}</div>`;}
 out.innerHTML=metrics(r)+`<div class="card"><div class="section-title" style="margin-top:0"><h3>${text('Observer le résultat','Observe the result')}</h3>${['forecast','safety','inventory','bullwhip'].includes(selected)?`<span class="chip">${text('Même graine = même expérience','Same seed = same experiment')}</span>`:''}</div>${figures(r,p)}${diagnostics(r,p)}<div class="alert">${E(t(defs[selected].question))}</div><div class="toolbar"><button class="btn btn-outline btn-small" id="save-scenario">${text('Mémoriser A','Save scenario A')}</button><button class="btn btn-outline btn-small" id="clear-scenario">${text('Effacer la comparaison','Clear comparison')}</button><button class="btn btn-outline btn-small" id="export-csv">CSV</button><button class="btn btn-outline btn-small" id="export-svg">${text('Graphique SVG','Chart SVG')}</button><button class="btn btn-outline btn-small" id="export-json">${text('Scénario JSON','Scenario JSON')}</button></div></div>${compare}<div class="card"><h3>${text('Comprendre le calcul','Understand the calculation')}</h3>${steps(r,p)}<div class="alert">${E(t(defs[selected].note))}</div>${selected==='forecast'?table(r.comparison):selected==='bullwhip'?table(r.comparison):''}<details><summary>${text('Voir les données et résultats intermédiaires','View data and intermediate results')}</summary>${table(r.rows)}</details></div>`;
 out.querySelectorAll('[data-toggle-series]').forEach(b=>b.onclick=()=>{const j=b.dataset.toggleSeries,off=b.classList.toggle('off');b.setAttribute('aria-pressed',String(!off));b.closest('.sim-figure').querySelectorAll(`[data-series="${j}"]`).forEach(g=>g.style.display=off?'none':'');});
 out.querySelector('#save-scenario').onclick=()=>{checkpoint={module:selected,params:{...p},result:JSON.parse(JSON.stringify(r))};show();ctx.notify(text('Scénario A mémorisé. Modifier un paramètre pour comparer.','Scenario A saved. Change a parameter to compare.'));};
 out.querySelector('#clear-scenario').onclick=()=>{checkpoint=null;show();};
 out.querySelector('#export-json').onclick=()=>ctx.download(`SCM_${selected}.json`,JSON.stringify({module:selected,parameters:p,result:r},null,2),'application/json');
 out.querySelector('#export-csv').onclick=()=>{const rows=r.rows||[],keys=Object.keys(rows[0]||{}),q=v=>'"'+String(v??'').replaceAll('"','""')+'"';ctx.download(`SCM_${selected}.csv`,'\ufeff'+[keys.map(q).join(','),...rows.map(row=>keys.map(k=>q(row[k])).join(','))].join('\r\n'),'text/csv;charset=utf-8');};
 out.querySelector('#export-svg').onclick=()=>{const svgs=Array.from(out.querySelectorAll('svg'));if(svgs.length===1)ctx.download(`SCM_${selected}.svg`,new XMLSerializer().serializeToString(svgs[0]),'image/svg+xml');else if(svgs.length){const combined=document.createElementNS('http://www.w3.org/2000/svg','svg');combined.setAttribute('xmlns','http://www.w3.org/2000/svg');combined.setAttribute('viewBox',`0 0 920 ${svgs.length*400}`);svgs.forEach((svg,i)=>{const clone=svg.cloneNode(true);clone.setAttribute('x','0');clone.setAttribute('y',String(i*400));clone.setAttribute('width','920');clone.setAttribute('height','380');combined.appendChild(clone);});ctx.download(`SCM_${selected}.svg`,new XMLSerializer().serializeToString(combined),'image/svg+xml');}};
 }catch(err){last=null;lastParams=null;out.innerHTML=`<div class="alert error" role="alert"><strong>${text('Vérifier les paramètres','Check the parameters')}</strong><p>${E(parameterError(err.message))}</p></div>`;}}
function fieldVisibility(){const v=key=>root.querySelector('#sim-'+key)?.value;const hide=(key,condition)=>{const field=root.querySelector(`[data-field="${key}"]`);if(field)field.hidden=condition;};
 if(selected==='forecast')hide('values',v('scenario')!=='custom');
 if(selected==='trend'){hide('values',v('mode')==='season');hide('quarters',v('mode')!=='season');hide('annual',v('mode')!=='season');}
 if(selected==='eoq')hide('p',v('mode')!=='epq');
 if(selected==='safety'){hide('rho',v('mode')!=='ar');hide('spread',v('mode')!=='variable');}
}
function render(container,context){ctx=context;root=container;const t=ctx.t,E=ctx.escape,d=defs[selected];root.innerHTML=`<div class="page-heading"><div><div class="eyebrow">${text('OBSERVER · CALCULER · INTERPRÉTER','OBSERVE · CALCULATE · INTERPRET')}</div><h1>${text('Le laboratoire SCM','The SCM laboratory')}</h1><p>${text('Onze ateliers pour rendre les formules concrètes. Changer une seule donnée, anticiper l’effet, puis vérifier.','Eleven workshops to make formulas concrete. Change one input, predict the effect, then check.')}</p></div><span class="chip">11 ${text('ateliers','workshops')}</span></div><div class="card"><label class="field"><span>${text('Choisir un atelier','Choose a workshop')}</span><select id="sim-module">${Object.entries(defs).map(([id,obj],i)=>`<option value="${id}" ${id===selected?'selected':''}>${String(i+1).padStart(2,'0')} · ${E(t(obj.title))}</option>`).join('')}</select></label><p class="muted sim-description" style="margin:16px 0 22px">${E(t(d.desc))}</p>${studyGuide(selected,ctx.lang,t(d.desc),E)}<div class="parameter-grid">${d.fields.map(field).join('')}</div><div class="toolbar" style="margin-top:24px"><button class="btn btn-primary" id="sim-run">${text('Calculer et visualiser','Calculate and visualise')}</button><button class="btn btn-outline" id="sim-reset">${text('Réinitialiser','Reset')}</button><label class="small"><input type="checkbox" id="sim-auto" checked> ${text('Actualisation automatique','Auto update')}</label></div></div><div id="sim-results" aria-live="polite"></div>`;
 root.querySelector('#sim-module').onchange=e=>{try{read();}catch(_){}selected=e.target.value;checkpoint=null;render(root,ctx);};root.querySelector('#sim-run').onclick=show;root.querySelector('#sim-reset').onclick=()=>{delete states[selected];checkpoint=null;render(root,ctx);};
 d.fields.forEach(f=>{const e=root.querySelector('#sim-'+f.key);e.oninput=()=>{const output=root.querySelector('#out-'+f.key);if(output)output.textContent=f.key==='service'?pct(Number(e.value)):fmt(Number(e.value),3);};e.onchange=()=>{fieldVisibility();if(root.querySelector('#sim-auto').checked)show();};});fieldVisibility();show();}
window.SCMSimulations={render,defs,getLast:()=>last,getParameters:()=>lastParams,compute,computeFor:(name,p)=>compute(p,name)};
})();

<div class="title">

# SENG423 Group 6 — Canlı Cisco Packet Tracer Sunum ve Kullanım Kılavuzu

Telefondan okunacak şekilde hazırlandı. Kısa adımlar, net komutlar.

**Dosya:** `G6_final_segmented.pkt` · **Sürüm:** Cisco Packet Tracer 9.0.1
**Sorumlu:** Konuşmacı 3 (22050951007), yanında yardımcı olarak Konuşmacı 2.

Bu kılavuzdaki adımların hepsi, kurulum ve test sırasında aynı dosyada gerçekten yaptığımız işlemlerdir. Bizim prova etmediğimiz tek adım (Environment penceresinden sıcaklık/duman değiştirmek) açıkça **"prova edilmedi"** diye işaretlenmiştir.

</div>

<div class="pb"></div>

## 1. Sunumdan önce

**Kopyalanacak dosyalar (USB + bulut, iki kopya):**

- `01_PacketTracer/G6_final_segmented.pkt` (canlı gösterim dosyası)
- `01_PacketTracer/G6_baseline_flat.pkt` (karşılaştırma için, isteğe bağlı)
- `09_Presentation/G6_SENG423_Presentation.pptx` ve `.pdf`
- `07_Screenshots/` klasörünün tamamı (yedek kanıt)
- Bu kılavuz ve konuşma metinleri (telefonda)

**Packet Tracer sürümü:** 9.0.1. Daha eski bir sürüm (ör. 8.x) bu dosyayı açamayabilir. Sınıf bilgisayarında sürümü Help → About menüsünden kontrol edin.

**Açılış kontrolü (5 dakika):**

1. Packet Tracer'ı açın; Cisco hesabı ile giriş isterse girişi yapın.
2. File → Open → `G6_final_segmented.pkt`.
3. Dosya açılırken ek bir izin penceresi çıkmamalı (kurulumda kullanılan betik modülü 10.12.2026'da dosyadan kaldırıldı).
4. Ekranda 21 cihaz görünmeli: en üstte R-EDGE ve SRV-INTERNET; ortada SW-CORE ve üç sunucu (SRV-INTERNET, SRV-IOT, SRV-DNS); solda SW-FL1, iki ADM PC'si, FIN PC'si, AP-GUEST ve misafir dizüstü bilgisayarı; sağda SW-FL2, ENG ve IT-ADMIN PC'leri, AP-IOT, hareket sensörü, lamba, sıcaklık monitörü, klima, duman dedektörü ve siren.
5. Bağlantı ışıklarının yeşil olmasını bekleyin (switch portları açılırken 30–60 saniye turuncu kalabilir). Sağ alttaki **Realtime** modunda kalın.

**Ekran düzeni:** Packet Tracer tam ekran. Yazı küçük görünürse View → Zoom In. Slaytlar ayrı bir masaüstünde ya da pencerede; Cmd+Tab (Windows'ta Alt+Tab) ile geçiş yapın.

**Hoca gelmeden önce mutlaka deneyin:**

- LT-GUEST-01 → Desktop → Web Browser → `http://www.publicweb.test` (sayfa açılmalı).
- PC-IT-ADMIN → Desktop → Command Prompt → `ping 192.168.60.10` (cevap gelmeli).
- Hareket sensörü testi (bölüm 6.1) bir kez.
- R-EDGE'de `show access-lists` çalışıyor mu (bölüm 5).

İlk ping'lerde bir iki "Request timed out" görmek normaldir (ARP öğrenme). Bu yüzden önceden bir tur deneyin.

<div class="pb"></div>

## 2. Projeyi açmak

- **Dosya açma:** File → Open (Mac: Cmd+O, Windows: Ctrl+O) → dosyayı seçin → Open. Önceki ağı kaydetme sorusu gelirse **No**.
- **Logical / Physical görünüm:** Sol üstteki **Logical** düğmesi topoloji görünümüdür (sunumda bunu kullanın). **Physical** düğmesi binayı ve rafları gösterir; gerekmedikçe geçmeyin.
- **Bir cihazı açmak:** Cihaza bir kez tıklayın. Pencerede sekmeler var: *Physical*, *Config*, *Desktop* (PC'lerde), *CLI* (router/switch'lerde).
- **Realtime / Simulation:** Sağ alt köşedeki iki düğme.

**Router/switch CLI girişi:** CLI sekmesinde Enter'a basın.

```
Username: netadmin
Password: G6admin
R-EDGE#
```

`netadmin` kullanıcısı en yüksek yetkiye (privilege 15) sahip olduğu için giriş yapar yapmaz işaret **#** olur; ayrıca `enable` yazmanız gerekmez. Şifre yazılırken ekranda görünmez. `G6enable`'ı komut olarak yazarsanız router "Unknown command" der; zararsızdır.

(Bunlar yalnızca bu simülasyon için tanımlanmış test şifreleridir.)

## 3. Bağlantı gösterimi

**3.1 Aynı VLAN (C-01):** PC-ADM-01 → Desktop → Command Prompt:

```
ping 192.168.10.22
```

Beklenen: "Reply from 192.168.10.22" ×4. Kanıtladığı: aynı VLAN'daki cihazlar router'a gitmeden konuşur.

**3.2 VLAN'lar arası (C-03):** Aynı pencerede:

```
tracert 192.168.20.21
```

Beklenen: 1. satır 192.168.10.1 (ağ geçidi, yani R-EDGE), 2. satır 192.168.20.21. Kanıtladığı: router-on-a-stick çalışıyor.

**3.3 DNS + web (C-06):** PC-ADM-01 → Desktop → Web Browser → `http://intranet.office.local` → Go. Beklenen: "Group 6 Intranet" sayfası.

**3.4 DHCP (C-05):** PC-FIN-01 → Command Prompt → `ipconfig /all`. Beklenen: IP 192.168.20.2x, Gateway 192.168.20.1, DNS 192.168.60.11.

> Not: DHCP adresleri .21'den başlar; cihazların aldığı son oktet (ör. .21, .22) sırayla değişebilir. Ping'den önce `ipconfig` ile hedefin adresini kontrol edin.

## 4. VLAN gösterimi

SW-FL1 (veya SW-FL2) → CLI → giriş yapın (işaret `SW-FL1#` olmalı):

```
show vlan brief
show interfaces trunk
```

Bakılacaklar: `show vlan brief` çıktısında Fa0/1–2 VLAN 10, Fa0/5 VLAN 20, Fa0/10 VLAN 50; kullanılmayan portlar VLAN 999'da. `show interfaces trunk` çıktısında Native vlan **999**, izin verilen VLAN'lar **10,20,30,40,50,60,99**.

R-EDGE → CLI:

```
show ip interface brief
```

Bakılacaklar: G0/0.10 … G0/0.99 alt arayüzleri, her biri .1 adresiyle **up/up**.

<div class="pb"></div>

## 5. ACL güvenlik gösterimi

**5.1 İzin verilen (C-08):** LT-GUEST-01 → Desktop → Web Browser → `http://www.publicweb.test`. Beklenen: "Public Internet Web Server" sayfası. Misafirin İnternet erişimi var.

**5.2 Engellenen (S-01):** LT-GUEST-01 → Command Prompt:

```
ping 192.168.20.21
```

Beklenen: 4 kez "Reply from 192.168.50.1: Destination host unreachable." ve %100 kayıp. Cevabı veren 192.168.50.1 misafir ağının ağ geçidi, yani R-EDGE: router paketi ACL ile reddedip bunu misafire bildiriyor. Karar veren kural: ACL_GUEST_IN satır 40 (`deny ip 192.168.50.0 0.0.0.255 192.168.0.0 0.0.255.255`).

**5.3 Sayaçlar (S-14):** R-EDGE → CLI → giriş yapın (işaret `R-EDGE#`):

```
show access-lists
```

Çıktı uzunsa `--More--` görünür: **boşluk** tuşuyla devam edin. Bakılacaklar: ACL_GUEST_IN satır 40'ın yanında "(N matches)". Ping'den sonra bu sayının arttığını gösterin. Testlerden sonra kaydettiğimiz değerler: GUEST 43, SERVERS 21, MGMT 18, INTERNET 7 (sayılar sunum sırasında daha yüksek olabilir).

**5.4 Ele geçirilmiş IoT (S-04 / C-14):** Bölüm 7'deki kayıtlı senaryoyla (SCN-ISOLATE ve SCN-REACH) gösterin.

## 6. IoT gösterimi

### 6.1 Hareket → lamba (I-01) — prova edildi

1. Topolojide IOT-MOTION-01 (beyaz hareket dedektörü) ve IOT-LIGHT-01 (sarı lamba) birlikte görünsün.
2. Klavyede **Alt** (Mac'te **Option**) tuşuna basılı tutun.
3. Fareyi hareket sensörünün üzerinde birkaç saniye gezdirin (tıklamadan).
4. Beklenen: lamba yanar (sarı ışık). Alt'ı bırakıp fareyi uzaklaştırın; yaklaşık 5 saniye sonra lamba söner (S1_LIGHT_OFF kuralı).

Ne söylenecek: "Sensör durumu SRV-IOT'ye gitti, sunucudaki S1_LIGHT_ON kuralı lambaya komut gönderdi; bu trafik router ve iki ACL'den geçti."

### 6.2 IoT panosu (C-11) — prova edildi

1. PC-IT-ADMIN → Desktop → Web Browser → `http://iot.office.local`.
2. Giriş: kullanıcı `iotadmin`, şifre `G6iot2026`.
3. Altı cihaz listelenir. Bir cihazın satırını açınca anlık durumu görünür.
4. **Conditions** sekmesinde altı kural görünür (S1_LIGHT_ON/OFF, S2_AC_ON/OFF, S3_SIREN_ON/OFF).

Engellenen karşılaştırma (S-08): PC-FIN-01'den aynı adres "Request Timeout" verir.

> Uyarı: Panodan lambayı "On" yapmak, hareket yokken S1_LIGHT_OFF kuralı tarafından hemen geri alınır. I-04 testinde bu kuralı geçici olarak kapattık. Canlı gösterimde panodan lamba açmayın; hareket sensörünü kullanın.

### 6.3 Sıcaklık → klima ve duman → siren (I-02, I-03) — Environment penceresi **prova edilmedi**

Testlerde ortam sıcaklığını ve duman seviyesini Packet Tracer'ın betik arayüzüyle değiştirdik (Physical → Environment penceresinin betik karşılığı). Packet Tracer'ın Environment penceresini GUI'den kullanmayı prova etmedik. Bu yüzden:

- **Önerilen yol:** Kuralları panoda (Conditions sekmesi) gösterin, ardından kayıtlı kanıtları açın: `07_Screenshots/I-02_AC_on_above_26.png`, `I-02_AC_off_below_24.png`, `I-03_siren_on_smoke_alarm.png`, `I-03_siren_off_smoke_cleared.png`.
- **İsteğe bağlı (yalnızca sunumdan önce sizin denediğiniz takdirde):** Physical görünümde Environment ayarlarından ortam sıcaklığını 26 °C'nin, duman seviyesini yaklaşık %50'nin üzerine çıkarmayı deneyin. Duman dedektörü yaklaşık %50'de alarm verir (%40 yetmedi). Değişiklik 1–2 dakika içinde kendiliğinden temel değere geri döner. Bunu sınıfta ilk kez denemeyin.

<div class="pb"></div>

## 7. Simulation modu

**Moda geçiş:** Sağ alttaki **Simulation** düğmesi. Simulation Panel açılır (Event List, Play Controls, Event List Filters).

**Filtre:** Event List Filters → **Edit Filters** → IPv4 sekmesinde yalnızca **ICMP**'yi işaretleyin. IoT trafiğini izlemek için Misc sekmesinde **IoT** ve **IoT TCP**'yi de işaretleyin.

**Paket üretmek (Simple PDU):** Üst araç çubuğundaki kapalı zarf simgesi (**Add Simple PDU**). Önce kaynak cihaza, sonra hedef cihaza tıklayın. PDU sağ alttaki listeye eklenir.

**İlerletmek:** **Capture/Forward** (adım adım) ya da **Play** (otomatik). Paketler topolojide zarf olarak hareket eder. Event List'te her olayın *Time(sec)*, *Last Device*, *At Device* ve *Type* değeri görünür. Bir olaya tıklarsanız katman katman ayrıntı açılır; ACL'nin paketi düşürdüğü yer burada görünür.

**Çok olay uyarısı:** Olay sayısı sınırı dolarsa bir pencere çıkar; **View Previous Events** seçin.

**Kayıtlı senaryolar (en hızlı yol):**

1. Sağ alttaki senaryo listesinden **SCN-REACH** seçin. 7 PDU listelenir.
2. Her satırın **Fire** sütunundaki kırmızı topa çift tıklayın (ya da Realtime modunda çalıştırın). *Last Status* "Successful" olmalı (7/7).
3. **SCN-ISOLATE** seçin ve aynı şeyi yapın. 10 PDU'nun hepsi "Failed" olmalı (tasarım gereği engellendi).

> Dosyayı yeni açtıktan sonra ilk denemede birkaç PDU ARP öğrenme nedeniyle "Failed" olabilir. Aynı PDU'yu bir kez daha ateşleyin (yeniden açma testinde 7/7 böyle elde edildi).

**Başarılı ve engellenen paketi açıklamak:** Başarılı pakette zarf hedefe ulaşır ve geri döner, Event List'te cevap (echo-reply) görünür. Engellenen pakette zarf R-EDGE'de kaybolur; olay ayrıntısında router'ın paketi ACL nedeniyle düşürdüğü yazar.

## 8. Performans gösterimi

1. Simulation moduna geçin; filtre yalnızca ICMP.
2. Add Simple PDU ile PC-ADM-01 → PC-FIN-01 (P2).
3. Capture/Forward ile ilerleyin; Event List'te echo isteğinin PC-FIN-01'e vardığı satırdaki *Time(sec)* değerini okuyun. Son tasarımda yaklaşık **0,006 s**; düz ağda 0,002 s idi.
4. Açıklama: "Paket router'a gidip döndüğü için dört ekstra atlama var; her biri yaklaşık 1 ms simülasyon süresi."
5. Kanıt görselleri: `07_Screenshots/Q-P2-base.png`, `Q-P2-final.png`.

Bu süreler Packet Tracer'ın simülasyon zamanıdır, gerçek ağ gecikmesi değildir.

<div class="pb"></div>

## 9. Acil durum planı

| Sorun | Ne yapılır |
|---|---|
| Packet Tracer çöktü | Hemen slayt 13'e ve `07_Screenshots/` klasörüne geçin. Yeniden açma süresi 1 dakikadan uzunsa canlı gösterimi bırakın. |
| Bir cihaz bağlantısız görünüyor (kırmızı ışık) | 30–60 saniye bekleyin. Hâlâ kırmızıysa: kaydetmeden dosyayı yeniden açın (File → Open, kaydetme sorusuna No). |
| ACL beklenmeyen trafiği engelledi | Önce hedefin IP adresini `ipconfig` ile kontrol edin (DHCP adresi değişmiş olabilir). Sonra ping'i bir kez daha deneyin (ARP). ACL'yi sınıfta değiştirmeyin. |
| IoT sensörü tetiklenmiyor | Alt/Option tuşuna basılı tutarken fareyi hareket ettirdiğinizden emin olun. Olmazsa `I-01_before_during_after.png` görselini gösterin. |
| `.pkt` açılmıyor | Sürümü kontrol edin (9.0.1 gerekli). Yedek kopyayı deneyin. Olmazsa ekran görüntüleriyle devam edin. |
| Beklenmeyen bir izin penceresi çıktı | Dosyanın eski bir kopyasını açmış olabilirsiniz; `FINAL_DELIVERY/A_Network_Project` içindeki dosyayı açın. |
| Süre yetmiyor | Yalnızca "2 dakikalık gösterim"i yapın (aşağıda). |
| Sınıf bilgisayarında farklı sürüm var | Kendi MacBook'unuzu projektöre bağlayın; o da yoksa ekran görüntüleri. |

### 2 dakikalık acil gösterim (dosya açık ve hazırken)

1. **0:00–0:20** Topolojiyi gösterin: "21 cihaz, 7 VLAN, tek router."
2. **0:20–0:50** LT-GUEST-01 web tarayıcısı → `www.publicweb.test` açılır; Command Prompt → `ping 192.168.20.21` → "Destination host unreachable".
3. **0:50–1:20** Senaryo listesinden SCN-ISOLATE → birkaç PDU ateşleyin → "Failed". SCN-REACH → "Successful".
4. **1:20–1:45** Alt/Option + fare hareket sensörünün üzerinde → lamba yanar.
5. **1:45–2:00** R-EDGE CLI → `show access-lists` → deny sayaçları.

Packet Tracer hiç açılmazsa aynı sırayla şu görselleri gösterin: `topology_final.png` → `C-08.png` → `SCN-ISOLATE.png` → `SCN-REACH.png` → `I-01_before_during_after.png` → `06_Testing/show_outputs/FINAL_S-14_R-EDGE_show_access-lists.txt`.

## 10. Sunum kontrol listesi

- [ ] Dosyalar USB'de ve bulutta.
- [ ] Packet Tracer 9.0.1 açılıyor, hesap girişi yapıldı.
- [ ] `G6_final_segmented.pkt` açıldı, 21 cihaz görünüyor, ışıklar yeşil.
- [ ] Realtime modunda.
- [ ] Bir tur ping atıldı (ARP ısındı).
- [ ] Hareket sensörü bir kez denendi.
- [ ] R-EDGE CLI'ye giriş denendi (netadmin / G6admin; işaret doğrudan `R-EDGE#`).
- [ ] Slaytlar açık, Packet Tracer'a geçiş denendi.
- [ ] Ekran görüntüleri klasörü açık (yedek).
- [ ] Konuşmacılar sırayı biliyor: 1 → 2 → 3, canlı gösterim slayt 13'te.

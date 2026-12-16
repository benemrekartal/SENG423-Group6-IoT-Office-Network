<div class="title">

# SENG423 Nesnelerin İnterneti — Grup 6

## Sunum Konuşma Metinleri (Türkçe, üç konuşmacı)

**Proje:** Office Network Design Using Cisco Packet Tracer
(Cisco Packet Tracer ile Ofis Ağı Tasarımı)

**Ankara Yıldırım Beyazıt Üniversitesi — Yazılım Mühendisliği Bölümü**

| Konuşmacı | Öğrenci No | Slaytlar | Süre |
|---|---|---|---|
| Konuşmacı 1 | 22050911039 | 1–5 | yaklaşık 5,5 dk |
| Konuşmacı 2 | 22050911032 | 6–9 | yaklaşık 5,5 dk |
| Konuşmacı 3 | 22050951007 | 10–14 | yaklaşık 6 dk |

Bu metinler, Packet Tracer 9.0.1'de gerçekten kurduğumuz ve test ettiğimiz son projeye göre yazılmıştır. İçindeki bütün sayılar `06_Testing/Test_Plan_and_Results.xlsx` çalışma kitabındaki ölçülmüş sonuçlardan alınmıştır.

</div>

<div class="pb"></div>

## 1. Sunuma genel bakış ve zamanlama

Sunum İngilizce slaytlarla yapılır, konuşma Türkçe ya da İngilizce olabilir; bu metinler Türkçe hazırlanmıştır. Toplam hedef süre 16–17 dakikadır. Her konuşmacı kendi bölümünü 5–6 dakikada bitirir.

| Slayt | Başlık (slayttaki İngilizce başlık) | Konuşmacı | Süre |
|---|---|---|---|
| 1 | Office Network Design Using Cisco Packet Tracer | 1 | 0:40 |
| 2 | Flat office networks give IoT devices too much reach | 1 | 1:20 |
| 3 | Four measurable objectives | 1 | 1:00 |
| 4 | A two-floor smart office with six functions | 1 | 1:00 |
| 5 | Physical architecture: simple tree, one policy point | 1 | 1:30 |
| 6 | VLAN and IP addressing plan | 2 | 1:15 |
| 7 | Routing and network services | 2 | 1:30 |
| 8 | IoT integration: every automation crosses the router | 2 | 1:30 |
| 9 | Security policy: five ACLs, least privilege | 2 | 1:30 |
| 10 | Test methodology: compare against a flat baseline | 3 | 1:00 |
| 11 | Results: policy verified, then measured in Packet Tracer | 3 | 1:30 |
| 12 | Measured cost of segmentation: simulated delay | 3 | 1:15 |
| 13 | Live demonstration in the final Packet Tracer file | 3 | 1:30 |
| 14 | Conclusion and next steps | 3 | 0:45 |

**Akılda tutulacak temel sayılar:** 21 cihaz · 7 işlevsel VLAN + VLAN 999 · 5 genişletilmiş ACL + 1 standart VTY ACL'si · 3 IoT senaryosu (6 kural) · 34 testin 34'ü başarılı (14 bağlantı, 14 güvenlik, 6 IoT) · düz ağda 13 saldırı akışının 0'ı engellendi, bölümlenmiş ağda 13'ün 13'ü · router üzerinden geçen her ekstra atlama yaklaşık +1 ms simülasyon süresi.

<div class="pb"></div>

## 2. KONUŞMACI 1 — 22050911039

### Slayt 1 — Office Network Design Using Cisco Packet Tracer · Konuşmacı 1 · 0:40

*Sahne notu: Kapak slaytındaki dört sayıyı (21 cihaz, 7 VLAN, 5 ACL, 3 senaryo) eliyle gösterin.*

Hocam, herkese merhaba. Biz SENG423 Nesnelerin İnterneti dersinin 6. grubuyuz. Projemizin adı "Office Network Design Using Cisco Packet Tracer", yani Cisco Packet Tracer ile bir ofis ağı tasarımı. Ben 22050911039 numaralı öğrenciyim; problemi, hedefleri ve fiziksel mimariyi anlatacağım. Ardından 22050911032 numaralı arkadaşım mantıksal tasarımı ve güvenliği, 22050951007 numaralı arkadaşım da testleri, sonuçları ve canlı gösterimi sunacak. Kapakta gördüğünüz dört sayı projenin özeti: 21 cihazlık bir ağ, kullanılan 7 VLAN, 5 genişletilmiş erişim listesi ve 3 IoT otomasyon senaryosu. Bunların hepsini Packet Tracer 9.0.1'de gerçekten kurduk ve test ettik.

### Slayt 2 — Flat office networks give IoT devices too much reach · Konuşmacı 1 · 1:20

*Sahne notu: Önce soldaki kırmızı kutuyu, sonra sağdaki yeşil kutuyu gösterin.*

Önce neden bu problemi seçtiğimizi anlatayım. Küçük ofislerin çoğunda ağ "düz" (flat) kurulur. Bunun anlamı şu: bütün bilgisayarlar, yazıcılar, misafir dizüstü bilgisayarları ve akıllı cihazlar aynı alt ağdadır (subnet). Bu kurulum kolaydır ama her cihaz diğer her cihaza doğrudan ulaşabilir. Bir ofise akıllı aydınlatma, sıcaklık sensörü ya da duman dedektörü eklendiğinde durum daha da riskli hale gelir. Bu IoT cihazlarının yazılımı genellikle zayıftır, güncellemeleri azdır ve varsayılan şifrelerle çalışırlar. Saldırgan böyle bir sensörü ele geçirirse, düz ağda o sensörden muhasebe bilgisayarına, yönetim cihazlarına ya da sunuculara rahatça geçebilir. Buna yanal hareket (lateral movement) denir. Slaytın altında da belirttiğimiz gibi, Mirai botnet'i yaklaşık 600 bin IoT cihazını ele geçirmişti; yani bu teorik bir risk değil. Sağ taraftaki çözümümüz şu: her işlevi kendi VLAN'ına ayırıyoruz, IoT cihazlarının yalnızca IoT sunucusuyla konuşmasına izin veriyoruz, misafirlere yalnızca İnternet veriyoruz ve ağ cihazlarını sadece BT yöneticisinin yönetmesini sağlıyoruz.

### Slayt 3 — Four measurable objectives · Konuşmacı 1 · 1:00

*Sahne notu: Kartları soldan sağa sırayla gösterin.*

Projeye başlarken hedeflerimizi ölçülebilir olacak şekilde yazdık. Birinci hedef erişilebilirlik (reachability): izin verilmesi gereken her trafik çalışmalı. Bunu 14 bağlantı testiyle ölçtük ve hedefimiz yüzde yüzdü. İkinci hedef izolasyon (isolation): misafir, IoT, yönetim ve İnternet sınırları korunmalı. Bunun için 14 güvenlik testi tanımladık. Üçüncü hedef çalışan IoT: algılama, bağlantı, işleme, eyleme geçme ve görselleştirme zincirinin tamamı çalışmalı. Bunu 3 senaryo ve 6 IoT testiyle kontrol ettik. Dördüncü hedef bölümlemenin maliyetini ölçmek: güvenlik bize ne kadar gecikme ve kaç ekstra atlamaya (hop) mal oluyor? Bunu 5 yol üzerinde, aynı cihazlara sahip düz bir temel ağla (baseline) karşılaştırdık. Yani yalnızca "güvenli bir ağ kurduk" demiyoruz; her iddiamızın arkasında bir test var.

### Slayt 4 — A two-floor smart office with six functions · Konuşmacı 1 · 1:00

*Sahne notu: Altı kutuyu kısaca gösterin, Finans kutusunda durun.*

Senaryomuz iki katlı küçük bir akıllı ofis. Altı işlevsel grubumuz var. Yönetim (Administration) VLAN 10'da iki bilgisayarla temsil ediliyor. Finans ve İnsan Kaynakları VLAN 20'de; burada hassas veri olduğu için korunması en önemli bölge burası. Mühendislik ve BT VLAN 30'da; BT yöneticisinin bilgisayarı PC-IT-ADMIN de burada ve sabit 192.168.30.10 adresine sahip. IoT cihazları VLAN 40'ta: hareket sensörü, akıllı lamba, sıcaklık sensörü, klima, duman dedektörü ve siren. Misafir Wi-Fi VLAN 50'de, sunucular ise VLAN 60'ta. Bunlara ek olarak switch'leri yönetmek için VLAN 99'u, İnternet'i temsil etmek için de router'ın arkasında bir web sunucusunu kullandık. Bu grupları gerçek bir ofisin ihtiyaçlarına göre seçtik: kimin neye erişmesi gerektiği birbirinden çok farklı.

### Slayt 5 — Physical architecture: simple tree, one policy point · Konuşmacı 1 · 1:30

*Sahne notu: Diyagramda yukarıdan aşağı inin: SRV-INTERNET → R-EDGE → SW-CORE → kat switch'leri. Sonra sağdaki üç kartı gösterin.*

Şimdi fiziksel mimariye geçelim. En üstte R-EDGE adlı bir Cisco ISR 2911 router var. Bu router tek bir fiziksel kablo, yani GigabitEthernet0/0 portu üzerinden çekirdek switch SW-CORE'a bağlı. SW-CORE'dan iki kat switch'ine, SW-FL1 ve SW-FL2'ye iniyoruz. Üçü de Cisco 2960 switch. Sunucular SW-CORE'a, kullanıcı bilgisayarları ve IoT cihazları ise kat switch'lerine bağlı. İki erişim noktamız (access point) var: biri misafirler için, biri kablosuz IoT cihazları için. Router'ın ikinci portu GigabitEthernet0/1 ise simüle edilmiş İnternet sunucusuna gidiyor.

Bu yapıyı ağaç (tree) şeklinde kurduk çünkü döngü (loop) içermiyor ve bir öğrenci projesi için anlaşılması kolay. En önemli kararımız router-on-a-stick, yani "tek kablolu router" modelini kullanmaktı. Bu modelde VLAN'lar arası bütün trafik tek bir 802.1Q trunk hattı üzerinden router'a çıkıyor ve router onu yönlendirip geri gönderiyor. Bunu seçmemizin nedeni şu: yönlendirme, DHCP ve bütün erişim listeleri tek bir noktada, R-EDGE üzerinde toplanıyor. Böylece güvenlik politikasını tek bir yerde yazıyor, tek bir yerde kontrol ediyoruz. Bunun bir bedeli var: iki farklı VLAN arasındaki paket router'a gidip geri döndüğü için yol uzuyor. Bu bedeli de ölçtük; sonuçları 3. arkadaşım gösterecek. Daha büyük bir ağda Layer 3 switch kullanılabilirdi, ama o zaman güvenlik kuralları birden fazla cihaza dağılırdı.

**Geçiş:** Fiziksel tasarım bu kadar. Şimdi 22050911032 numaralı arkadaşım bu ağı mantıksal olarak nasıl böldüğümüzü ve nasıl güvenli hale getirdiğimizi anlatacak.

<div class="pb"></div>

## 3. KONUŞMACI 2 — 22050911032

### Slayt 6 — VLAN and IP addressing plan · Konuşmacı 2 · 1:15

*Sahne notu: Tabloda VLAN numarası ile IP'nin üçüncü okteti arasındaki eşleşmeyi parmağınızla gösterin (10 → 192.168.10.0).*

Teşekkürler. Ben ağın mantıksal yapısını anlatacağım. VLAN, yani sanal yerel ağ (Virtual LAN), aynı fiziksel switch'e bağlı cihazları mantıksal olarak ayrı ağlara bölmemizi sağlıyor. Farklı VLAN'daki iki cihaz, aynı switch'e bağlı olsalar bile birbirlerini doğrudan göremez; aralarındaki trafik mutlaka router'dan geçmek zorundadır. Bu da bize trafiği kontrol edebileceğimiz bir nokta verir.

Adresleme planımızı ezberlemesi kolay olacak şekilde yaptık: VLAN numarası, IP adresinin üçüncü oktetiyle aynı. VLAN 10 için 192.168.10.0/24, VLAN 20 için 192.168.20.0/24 ve bu şekilde devam ediyor. Her ağın ağ geçidi (default gateway) .1 adresi ve bu adres router'ın ilgili alt arayüzünde tanımlı. Kullanıcı ve IoT VLAN'larında adresler DHCP ile .21'den .254'e kadar dağıtılıyor. Sunucular, yönetim adresleri ve BT yöneticisi ise sabit adres kullanıyor; çünkü erişim listelerinde bu adreslere tek tek atıf yapıyoruz. Tablonun altında VLAN 999'u görüyorsunuz: bu, trunk hatlarının yerel (native) VLAN'ı ve kullanılmayan bütün portlar bu VLAN'a alınıp kapatıldı. Böylece boşta duran bir porta takılan yabancı bir cihaz hiçbir ağa erişemiyor.

### Slayt 7 — Routing and network services · Konuşmacı 2 · 1:30

*Sahne notu: Üstteki renkli alt arayüz kutularını, ardından ortadaki koyu "802.1Q trunks" şeridini gösterin.*

VLAN'lar arası yönlendirme için R-EDGE'in G0/0 portunu yedi alt arayüze (subinterface) böldük: G0/0.10, G0/0.20 ve bu şekilde G0/0.99'a kadar. Her alt arayüz "encapsulation dot1q" komutuyla bir VLAN'a bağlanıyor ve o VLAN'ın .1 ağ geçidi adresini taşıyor. Switch'ler arasındaki ve router'a giden bağlantılar trunk port. Trunk, birden fazla VLAN'ın trafiğini aynı kablo üzerinden taşır ve her çerçeveye IEEE 802.1Q etiketi ekleyerek hangi VLAN'a ait olduğunu belirtir. Trunk'larda yalnızca kullandığımız VLAN'lara izin verdik: 10, 20, 30, 40, 50, 60 ve 99. Bilgisayarların bağlı olduğu portlar ise access port; bunlar tek bir VLAN'a aittir ve etiket taşımaz.

Servislere gelirsek: DHCP sunucusu router'ın kendisi. Her VLAN için ayrı bir havuz (pool) tanımladık ve kullanıcılara adres, ağ geçidi ve DNS sunucusu bilgisi otomatik veriliyor. DNS sunucusu SRV-DNS, adresi 192.168.60.11. Üç isim çözüyor: intranet.office.local, iot.office.local ve İnternet sunucusu için www.publicweb.test. SRV-DNS aynı zamanda intranet web sayfasını da yayınlıyor. İki kablosuz ağımız var: OFFICE-GUEST ve OFFICE-IOT; ikisi de WPA2 ile şifreli. Son olarak yönetim: bütün router ve switch'lere yalnızca SSH ile bağlanılabiliyor, Telnet kapalı ve VTY hatlarındaki standart ACL 10 yalnızca 192.168.30.10 adresine, yani BT yöneticisine izin veriyor.

### Slayt 8 — IoT integration: every automation crosses the router · Konuşmacı 2 · 1:30

*Sahne notu: Üstteki dört sütun başlığını (Sense, Connect, Process, Actuate) soldan sağa okuyun, sonra her satırı bir senaryo olarak anlatın.*

Projeyi IoT projesi yapan kısım burası. Altı IoT cihazımızın hepsi VLAN 40'ta ve hepsi IoT sunucusu SRV-IOT'ye kayıtlı (Remote Server registration). Otomasyon kuralları bu sunucuda çalışıyor. Slayttaki dört sütun bir IoT sisteminin aşamalarını gösteriyor: algılama (sensing), bağlantı (connectivity), işleme (processing) ve eyleme geçme (actuation). Beşinci aşama görselleştirme (visualization) en altta.

Birinci senaryo akıllı aydınlatma: hareket sensörü IOT-MOTION-01 hareket algıladığında SRV-IOT üzerindeki S1_LIGHT_ON kuralı lambayı açıyor; hareket bitince S1_LIGHT_OFF kuralı lambayı kapatıyor. Bu iki cihaz Wi-Fi ile AP-IOT'ye bağlı. İkinci senaryo iklimlendirme: sıcaklık 26 derecenin üzerine çıkınca klima açılıyor, 24 derecenin altına inince kapanıyor. Arada iki derecelik bir fark bırakmamızın nedeni klimanın sürekli açılıp kapanmasını önlemek. Üçüncü senaryo yangın alarmı: duman dedektörü alarm verince siren çalıyor, duman temizlenince susuyor.

Önemli nokta şu: sensör ve aktüatör aynı VLAN'da olsa bile birbirleriyle doğrudan konuşmuyor. Sensör veriyi sunucuya gönderiyor, sunucu kararı veriyor ve komutu aktüatöre gönderiyor. Sunucu VLAN 60'ta olduğu için her otomasyon paketi router'dan ve erişim listelerinden geçiyor. Simülasyon modunda bu yolu adım adım izledik. Görselleştirme tarafında ise IoT panosunu (dashboard) yalnızca BT yöneticisi açabiliyor.

### Slayt 9 — Security policy: five ACLs, least privilege · Konuşmacı 2 · 1:30

*Sahne notu: Soldaki beş ACL kutusunu, sonra sağdaki yeşil-kırmızı matriste "IOT" satırını gösterin.*

Güvenlik politikamız en az yetki (least privilege) ilkesine dayanıyor: herkes yalnızca işini yapmak için gereken erişime sahip. Bunu R-EDGE üzerindeki beş genişletilmiş ACL ile uyguladık. ACL_GUEST_IN misafir VLAN'ının girişinde duruyor ve misafirlere yalnızca DHCP, DNS, kendi ağ geçitlerine ping ve İnternet izni veriyor; 192.168 ile başlayan bütün iç ağlar yasak. ACL_IOT_IN, IoT VLAN'ının girişinde ve IoT cihazlarının yalnızca SRV-IOT ile konuşmasına izin veriyor. Yani ele geçirilmiş bir sensör bile Finans'a, yönetim ağına ya da İnternet'e ulaşamıyor. ACL_SERVERS_OUT, sunucu VLAN'ının çıkışında IoT sunucusunu koruyor: ona yalnızca IoT cihazları ve BT yöneticisi ulaşabiliyor. Bu sayede Finans kullanıcısı IoT panosunu açamıyor, ama DNS ve intranet herkese açık kalıyor. ACL_MGMT_OUT, yönetim VLAN'ını yalnızca BT yöneticisine açıyor. ACL_INTERNET_IN ise İnternet tarafında duruyor ve dışarıdan yalnızca dönüş trafiğine izin veriyor; dışarıdan başlatılan bağlantılar engelleniyor.

Burada bir teknik noktaya dikkat çekmek istiyorum: Cisco ACL'leri durumsuzdur (stateless). Yani router bir isteğe izin verdiğinde, cevabın geri dönebileceğini kendiliğinden hatırlamaz. Bu yüzden her akışı hem istek hem cevap yönünde ayrı ayrı kontrol ettik. Örneğin BT yöneticisi IoT cihazlarına ping atabiliyor, çünkü ACL_IOT_IN'de yalnızca 192.168.30.10'a giden "echo-reply" cevaplarına izin veren ayrı bir satır var. Sağdaki matris her kaynak ve hedef bölge için sonucu gösteriyor. Ayrıca her ACL'nin sonunda görünmez bir "implicit deny", yani "geri kalan her şeyi reddet" kuralı olduğunu unutmamak gerekiyor.

**Geçiş:** Tasarım ve güvenlik bu şekilde. Peki bunların gerçekten çalıştığını nereden biliyoruz? Bunu 22050951007 numaralı arkadaşım testler ve sonuçlarla gösterecek.

<div class="pb"></div>

## 4. KONUŞMACI 3 — 22050951007

### Slayt 10 — Test methodology: compare against a flat baseline · Konuşmacı 3 · 1:00

*Sahne notu: Soldaki iki kutuyu (Baseline file / Segmented file), sonra sağdaki dört sayıyı gösterin.*

Teşekkürler. Ben test yöntemimizi, sonuçları ve canlı gösterimi anlatacağım. Bir tasarımın iyi olduğunu söylemek için onu bir şeyle karşılaştırmak gerekiyor. Bu yüzden iki Packet Tracer dosyası hazırladık. Birincisi G6_baseline_flat.pkt: aynı 21 cihaz, ama tek bir alt ağda, VLAN ve ACL olmadan. İkincisi G6_final_segmented.pkt: yedi VLAN, router-on-a-stick, beş ACL ve IoT kurallarıyla son tasarımımız. Toplam 34 test tanımladık: 14 bağlantı testi, 14 güvenlik testi ve 6 IoT testi. Ayrıca beş ağ yolu üzerinde gecikme ölçtük. Her testin bir kaynağı, hedefi, komutu, beklenen sonucu ve kanıt olarak alınacak ekran görüntüsü önceden yazılıydı. Sonuçları ölçtükten sonra değil, ölçmeden önce beklentilerimizi belirledik.

### Slayt 11 — Results: policy verified, then measured in Packet Tracer · Konuşmacı 3 · 1:30

*Sahne notu: Önce soldaki yeşil kartı, sonra sağdaki "Measured in Packet Tracer 9.0.1" tablosunu satır satır gösterin.*

Doğrulamayı iki aşamada yaptık. Soldaki kart statik analiz: Packet Tracer'a girmeden önce ACL yapılandırmasını bir program ile analiz ettik ve politika matrisinin 99 hücresinin 99'unun niyetimizle uyuştuğunu gördük. Bu analiz sırasında bir tasarım hatası bulup düzelttik. Ancak bunun bir simülasyon değil, yapılandırma analizi olduğunu açıkça belirtmek istiyoruz.

Sağdaki tablo ise Packet Tracer'da gerçekten ölçtüklerimiz. Son tasarımda 14 bağlantı testinin 14'ü başarılı oldu: aynı VLAN içi ping, VLAN'lar arası ping, DHCP, DNS ile web sayfası açma, SSH ve IoT kaydı çalıştı. 13 saldırı akışının 13'ü engellendi. Aynı 13 akışı düz temel ağda denediğimizde 13'ünün de geçtiğini gördük, yani orada izolasyon sıfırdı. Bu karşılaştırma bölümlemenin etkisini çok net gösteriyor. 6 IoT testinin 6'sı da başarılı oldu. 100 pinglik ölçümlerde iki ağda da paket kaybı yüzde sıfırdı. Son olarak "show access-lists" komutuyla her ACL'nin deny satırında sıfırdan büyük eşleşme sayısı gördük; örneğin misafir ACL'sinde 43, IoT ACL'sinde 127 eşleşme vardı. Bir de negatif kontrol yaptık: ACL_IOT_IN'in 20. satırını geçici olarak sildiğimizde bütün IoT cihazları sunucuyla bağlantısını kaybetti ve lamba yanmadı. Satırı geri ekleyince her şey düzeldi. Bu da otomasyonun gerçekten router ve ACL'den geçtiğini kanıtlıyor.

### Slayt 12 — Measured cost of segmentation: simulated delay · Konuşmacı 3 · 1:15

*Sahne notu: Grafikte P2 çubuklarını gösterin (2 → 6 ms), sonra P1 ve P5'i gösterin (değişmiyor).*

Güvenliğin bir maliyeti var mı, onu ölçtük. Gecikmeyi Simülasyon modunda, Event List'teki paket zamanlarından okuduk. Bu değerler gerçek dünyadaki milisaniyeler değil, Packet Tracer'ın simülasyon zamanı; o yüzden karşılaştırma için kullanıyoruz. P1'de aynı VLAN'daki iki bilgisayar arasındaki süre iki ağda da 2 ms, çünkü paket router'a hiç gitmiyor. P2'de Yönetim'den Finans'a süre 2 ms'den 6 ms'ye çıkıyor. Bunun nedeni, düz ağda aynı switch üzerinde kalan paketin artık router'a gidip geri gelmesi. P3 4'ten 6'ya, IoT yolu P4 3'ten 5'e çıkıyor. P5'te misafirden İnternet'e süre değişmiyor, çünkü bu trafik zaten iki ağda da router'dan geçiyordu. Sonuç şu: eklenen süre, router üzerinden geçen ekstra atlama sayısıyla birebir uyuşuyor, atlama başına yaklaşık 1 ms. Gerçek zamanlı ping ölçümlerinde ise kablolu yollarda ölçülebilir bir fark görmedik ve kayıp sıfırdı.

### Slayt 13 — Live demonstration in the final Packet Tracer file · Konuşmacı 3 · 1:30

*Sahne notu: Bu noktada Packet Tracer'a geçin. Canlı gösterim kılavuzundaki "2 dakikalık gösterim" sırasını izleyin. Packet Tracer sorun çıkarırsa slayttaki ekran görüntüsüne ve 07_Screenshots klasörüne dönün.*

Slaytta gördüğünüz görüntü G6_final_segmented.pkt dosyasının gerçek topolojisi. Şimdi bunu canlı olarak göstereceğim. Önce misafir dizüstü bilgisayarından web tarayıcısıyla www.publicweb.test adresini açıyorum; sayfa geliyor, yani misafirin İnternet erişimi var. Aynı bilgisayardan Finans bilgisayarına ping attığımda router'ın kendisi "Destination host unreachable" cevabını veriyor, yani misafir iç ağa giremiyor. İkinci adımda ele geçirilmiş bir IoT cihazını canlandırıyorum: sıcaklık sensöründen Finans'a gönderilen paket "Failed" oluyor, ama aynı sensörden IoT sunucusuna giden paket "Successful". Üçüncü adımda Alt tuşuna basılı tutarak fareyi hareket sensörünün üzerinde gezdiriyorum ve lambanın yandığını görüyoruz. Son olarak router'da "show access-lists" komutunu çalıştırıyorum; deny satırlarındaki sayaçların arttığını görebilirsiniz. Ayrıca dosyaya kayıtlı iki senaryo var: SCN-REACH'teki 7 paketin 7'si başarılı, SCN-ISOLATE'teki 10 paketin 10'u tasarım gereği engelleniyor.

### Slayt 14 — Conclusion and next steps · Konuşmacı 3 · 0:45

*Sahne notu: Üç sütunu soldan sağa gösterin, son cümlede izleyicilere dönün.*

Toparlarsak: 21 cihazlık, yedi VLAN'lı, beş ACL'li ve üç IoT senaryolu bir akıllı ofis ağı tasarladık ve Packet Tracer'da kurduk. 34 testin 34'ü beklenen sonucu verdi; düz ağda 13 saldırı akışının hiçbiri engellenmezken, bizim tasarımımızda 13'ü de engellendi. Bunun bedeli VLAN'lar arası trafikte router başına yaklaşık 1 ms simülasyon süresi oldu. Sınırlamalarımızı da açıkça söylemek isteriz: ACL'ler durumsuz, ölçtüğümüz süreler simülasyon zamanı ve iki IoT tetiklemesini Packet Tracer'ın betik arayüzüyle yaptık. Gelecekte Layer 3 switch, NAT, durum tutan bir güvenlik duvarı (stateful firewall) ve cihaz başına kimlik doğrulama için 802.1X eklenebilir. Dinlediğiniz için teşekkür ederiz; sorularınızı memnuniyetle cevaplarız.

<div class="pb"></div>

## 5. Konuşmacılar arası geçişler

| Geçiş | Söyleyen | Cümle |
|---|---|---|
| 1 → 2 (Slayt 5 sonu) | Konuşmacı 1 | "Fiziksel tasarım bu kadar. Şimdi 22050911032 numaralı arkadaşım bu ağı mantıksal olarak nasıl böldüğümüzü ve nasıl güvenli hale getirdiğimizi anlatacak." |
| 2 başlangıcı | Konuşmacı 2 | "Teşekkürler. Ben ağın mantıksal yapısını anlatacağım." |
| 2 → 3 (Slayt 9 sonu) | Konuşmacı 2 | "Peki bunların gerçekten çalıştığını nereden biliyoruz? Bunu 22050951007 numaralı arkadaşım testler ve sonuçlarla gösterecek." |
| 3 başlangıcı | Konuşmacı 3 | "Teşekkürler. Ben test yöntemimizi, sonuçları ve canlı gösterimi anlatacağım." |
| Slayt 12 → 13 | Konuşmacı 3 | "Şimdi bunları canlı olarak Packet Tracer'da göstereyim." |

Geçişlerde konuşmayı bitiren kişi bir adım geri çekilir, sıradaki kişi bilgisayarın başına geçer. Slayt kumandası ya da klavye konuşan kişide olmalıdır.

## 6. Kısa prova rehberi

1. **Süreyi tutun.** Her kişi kendi bölümünü üç kez yüksek sesle, kronometreyle okusun. 6 dakikayı aşan kişi, sahne notları dışındaki örnek cümlelerden birini kısaltsın; teknik açıklamalar kalsın.
2. **Ezberlemeyin, anlayın.** Metni kelimesi kelimesine değil, paragraf paragraf öğrenin. Her paragrafın ana fikrini bir kelimeyle not alın (ör. "düz ağ", "yanal hareket", "çözüm").
3. **Sayıları kontrol edin.** 34/34, 13/13, 0/13, 14/14, 6/6, +1 ms/atlama, ACL sayaçları 43 ve 127. Bu sayıları üçünüz de bilmelisiniz.
4. **Canlı gösterimi en az iki kez prova edin.** Gösterimden önce Packet Tracer'ı açın, dosyayı yükleyin ve canlı gösterim kılavuzundaki kontrol listesini uygulayın. Packet Tracer açılmazsa hemen ekran görüntüleriyle devam edin; bunu önceden konuşun.
5. **Soru cevap.** Herkes kendi bölümünün sorularına cevap verir, ama çalışma kağıdındaki "en önemli 20 bilgi" listesini üç kişi de bilmelidir.
6. **Dürüst olun.** Bilmediğiniz bir soruda "bunu test etmedik, ama şöyle olacağını düşünüyoruz" demek, yanlış bir bilgi vermekten iyidir.

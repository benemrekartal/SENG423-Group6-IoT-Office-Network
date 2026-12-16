<div class="title">

# SENG423 Group 6 — Proje Teknik Çalışma Kağıdı ve Hoca Sorularına Hazırlık

**Proje:** Office Network Design Using Cisco Packet Tracer
**Öğrenciler:** 22050911039 · 22050911032 · 22050951007
**Ankara Yıldırım Beyazıt Üniversitesi — SENG423 Nesnelerin İnterneti**

Bu belge, projeyi en baştan öğrenmek isteyen ve Cisco ağları konusunda fazla deneyimi olmayan grup üyeleri için yazıldı. Her kavram önce basitçe tanımlanıyor, ardından projemizde nerede geçtiği gösteriliyor. Bütün sayılar Packet Tracer 9.0.1'de yaptığımız gerçek ölçümlerden alındı (`06_Testing/Test_Plan_and_Results.xlsx`).

**İçindekiler:** A. Projeyi anlamak · B. Ağ temelleri · C. VLAN ve yönlendirme · D. Güvenlik · E. IoT temelleri · F. Ders konularıyla ilişki · G. Test ve değerlendirme · H. Cisco komutları · I. Hoca soruları (55 soru) · J. Sınav günü özeti

</div>

<div class="pb"></div>

## A. Projeyi anlamak

**Projemiz nedir?** İki katlı küçük bir akıllı ofis için bölümlenmiş (segmented) ve güvenli bir ağ tasarladık, Cisco Packet Tracer 9.0.1'de kurduk ve test ettik. Ağda 21 cihaz, 7 işlevsel VLAN, VLAN'lar arası yönlendirme yapan tek bir router, DHCP ve DNS servisleri, iki kablosuz ağ, beş erişim listesi (ACL) ve üç IoT otomasyon senaryosu var.

**Hangi problemi çözüyoruz?** Düz (flat) bir ofis ağında her cihaz her cihaza ulaşabilir. Zayıf güvenlikli bir IoT cihazı ele geçirilirse saldırgan oradan Finans bilgisayarına, sunuculara ya da switch yönetimine geçebilir. Biz IoT cihazlarını, misafirleri ve yönetim ağını birbirinden ayırarak bu yanal hareketi (lateral movement) engelliyoruz.

**Neden IoT var?** Çünkü riskin kaynağı IoT cihazları. Ofise eklenen sensörler ve aktüatörler hem otomasyon sağlıyor hem de yeni bir saldırı yüzeyi oluşturuyor. Projemiz bu iki tarafı birlikte ele alıyor: otomasyon çalışmalı ama IoT cihazları ağın geri kalanına dokunamamalı.

**Bunu IoT projesi yapan nedir?** Gerçek bir IoT boru hattı (pipeline) kurduk: sensörler veriyi algılıyor (sensing), ağ üzerinden IoT sunucusuna gönderiyor (connectivity), sunucu kurallara göre karar veriyor (processing), aktüatörler harekete geçiyor (actuation) ve durum web panosunda görünüyor (visualization). Üç senaryonun üçü de bu beş aşamanın tamamını kullanıyor.

**Teknik katkımız nedir?** (1) IoT cihazlarını en az yetki ilkesiyle sınırlayan, istek ve cevap yönlerini ayrı ayrı düşünen bir ACL politikası. (2) Bu politikanın önce statik olarak (99/99 matris hücresi), sonra Packet Tracer'da gerçek testlerle (34/34) doğrulanması. (3) Aynı cihazlara sahip düz bir ağla ölçülebilir karşılaştırma: izolasyon 0/13'ten 13/13'e çıktı, bedeli VLAN'lar arası trafikte router başına yaklaşık +1 ms simülasyon süresi.

**Ne kurduk?** İki Packet Tracer dosyası: `G6_baseline_flat.pkt` (düz ağ, tek alt ağ 192.168.1.0/24, VLAN ve ACL yok) ve `G6_final_segmented.pkt` (son tasarım). Ara aşamaların kopyaları `01_PacketTracer/versions/` klasöründe.

**Neyi test ettik?** 14 bağlantı testi (C-01…C-14), 14 güvenlik testi (S-01…S-14), 6 IoT testi (I-01…I-06) ve 5 yol üzerinde gecikme (P1…P5).

**Sonuçlar neyi kanıtlıyor?** İzin verilmesi gereken bütün trafik çalışıyor (14/14), engellenmesi gereken bütün saldırı akışları engelleniyor (13/13; düz ağda 0/13), IoT otomasyonu ACL'ler açıkken çalışıyor (6/6) ve otomasyon gerçekten router'dan geçiyor (I-05 olay listesi, I-06 negatif kontrol). Güvenliğin bedeli küçük ve tahmin edilebilir: router üzerinden geçen her ekstra atlama yaklaşık 1 ms simülasyon süresi ekliyor.

<div class="pb"></div>

## B. Ağ temelleri

| Kavram | Ne işe yarar? (basit tanım) | Projemizde nerede? |
|---|---|---|
| LAN (Local Area Network) | Bir bina ya da ofis içindeki yerel ağ. | Bütün ofis ağımız bir LAN; VLAN'larla mantıksal parçalara bölündü. |
| WAN (Wide Area Network) | Şehirler ya da ülkeler arası geniş alan ağı; İnternet en büyük örnek. | WAN'ı R-EDGE G0/1 arkasındaki SRV-INTERNET (198.51.100.10) ile simüle ettik. |
| Router (yönlendirici) | Farklı ağlar arasında paketleri IP adresine göre yönlendirir. Katman 3 cihazı. | R-EDGE (Cisco ISR 2911): VLAN'lar arası yönlendirme, DHCP, bütün ACL'ler. |
| Switch (anahtar) | Aynı ağdaki cihazları birbirine bağlar, çerçeveleri MAC adresine göre iletir. Katman 2 cihazı. | SW-CORE, SW-FL1, SW-FL2 (Cisco 2960-24TT). |
| Access Point (erişim noktası) | Kablosuz cihazları kablolu ağa bağlar. | AP-GUEST (OFFICE-GUEST, VLAN 50) ve AP-IOT (OFFICE-IOT, VLAN 40), WPA2. |
| Server (sunucu) | Diğer cihazlara hizmet veren bilgisayar. | SRV-IOT (IoT kuralları ve pano), SRV-DNS (DNS + intranet), SRV-INTERNET (web). |
| Client (istemci) | Hizmet isteyen cihaz. | PC'ler, misafir dizüstü bilgisayarı, IoT cihazları (SRV-IOT'nin istemcileri). |
| IP adresi | Bir cihazın ağdaki mantıksal adresi (ör. 192.168.30.10). | PC-IT-ADMIN 192.168.30.10, SRV-IOT 192.168.60.10. |
| MAC adresi | Ağ kartının fiziksel, değişmeyen adresi; switch'ler bununla çalışır. | Switch'ler MAC tablosu tutar; DHCP bağlamalarında MAC görünür (`show ip dhcp binding`). |
| Subnet (alt ağ) | Bir IP ağının daha küçük parçası; içindeki cihazlar doğrudan konuşur. | Her VLAN bir /24 alt ağ: 192.168.10.0/24 … 192.168.99.0/24. |
| Subnet mask (alt ağ maskesi) | IP adresinin hangi kısmının ağ, hangi kısmının cihaz olduğunu söyler. | Hepsi 255.255.255.0 (/24): ilk üç oktet ağ, son oktet cihaz. |
| Default gateway (ağ geçidi) | Bir cihazın kendi alt ağı dışına paket gönderirken kullandığı router adresi. | Her VLAN'da .1: ör. VLAN 20'de 192.168.20.1 (R-EDGE G0/0.20). |
| DHCP | Cihazlara IP adresi, maske, ağ geçidi ve DNS bilgisini otomatik verir. | R-EDGE'de her VLAN için havuz; adresler .21–.254 (C-05 testi). |
| DNS | Alan adlarını IP adreslerine çevirir. | SRV-DNS 192.168.60.11: intranet.office.local, iot.office.local, www.publicweb.test. |
| HTTP | Web sayfalarını taşıyan uygulama protokolü (TCP 80). | Intranet (C-06), İnternet sayfası (C-07, C-08), IoT panosu (C-11). |
| TCP | Bağlantılı, güvenilir taşıma protokolü; kayıp paketi yeniden gönderir. | HTTP, SSH ve IoT haberleşmesi (Packet Tracer IoT: TCP 31000) TCP kullanır. |
| UDP | Bağlantısız, hızlı taşıma protokolü; garanti vermez. | DHCP (UDP 67/68) ve DNS sorguları (UDP 53). |
| ICMP | Hata ve kontrol mesajları protokolü; ping bunu kullanır. | Ping testleri; ACL'lerde `echo` ve `echo-reply` satırları. |
| Ping | ICMP echo isteği gönderip cevap bekleyerek erişilebilirliği ölçer. | Bağlantı/güvenlik testleri ve 100 pinglik RTT ölçümü. |
| Traceroute (`tracert`) | Paketin geçtiği router'ları sırayla gösterir. | C-03: 1. atlama 192.168.10.1 (router), 2. atlama Finans PC'si. |
| SSH | Ağ cihazlarına şifreli uzaktan komut satırı erişimi (TCP 22). | Bütün IOS cihazlarına yalnızca SSH; sadece PC-IT-ADMIN'den (C-10, S-07). |

<div class="pb"></div>

## C. VLAN ve yönlendirme

**VLAN (Virtual LAN):** Bir switch'i yazılımla birden fazla ayrı switch'e bölmek gibidir. Aynı VLAN'daki cihazlar doğrudan konuşur; farklı VLAN'daki cihazlar ancak bir router üzerinden konuşabilir.

**VLAN izolasyonu:** Farklı VLAN'lar arasında Katman 2'de hiçbir trafik geçmez. Bu yüzden VLAN'lar arası her paket router'a gelmek zorundadır ve biz orada ACL ile filtreleme yapabiliriz.

**Yayın alanı (broadcast domain):** Bir yayın (broadcast) paketinin ulaştığı cihazların tamamı. Her VLAN ayrı bir yayın alanıdır. Örneğin DHCP isteği bir yayındır; VLAN 50'deki misafirin isteği yalnızca VLAN 50'de dolaşır ve router'daki G0/0.50 alt arayüzü bunu DHCP havuzuna iletir.

**Access port:** Tek bir VLAN'a ait, etiketsiz (untagged) port. Örnek: SW-FL1 Fa0/5 → PC-FIN-01, VLAN 20.

**Trunk port:** Birden fazla VLAN'ı aynı kablo üzerinden taşıyan port. Örnek: SW-CORE Fa0/23 → SW-FL1 ve SW-CORE G0/1 → R-EDGE.

**IEEE 802.1Q:** Trunk üzerindeki her Ethernet çerçevesine 4 baytlık bir etiket ekleyen standart. Etiketin içinde VLAN numarası (12 bit, 1–4094) bulunur. Böylece karşı taraf çerçevenin hangi VLAN'a ait olduğunu bilir.

**Native VLAN:** Trunk üzerinde etiketsiz giden VLAN. Varsayılanı VLAN 1'dir; bu bir güvenlik riskidir (VLAN hopping saldırıları). Biz native VLAN'ı kullanılmayan VLAN 999 yaptık.

**VLAN 999:** "Park" VLAN'ı. Trunk'ların native VLAN'ı ve kullanılmayan bütün portlar bu VLAN'da ve kapalı (`shutdown`). Böylece boş bir porta takılan cihaz hiçbir ağa erişemez.

**Inter-VLAN routing:** VLAN'lar arası yönlendirme. Bizde bu işi R-EDGE yapıyor.

**Router-on-a-stick:** Router'ın tek fiziksel portunu (G0/0) trunk olarak kullanıp her VLAN için bir alt arayüz tanımlama yöntemi. Bütün VLAN'lar arası trafik bu tek kablodan router'a gidip geri döner.

**Router subinterface (alt arayüz):** Fiziksel bir portun mantıksal parçası. Örnek yapılandırma:

```
interface GigabitEthernet0/0.20
 encapsulation dot1Q 20
 ip address 192.168.20.1 255.255.255.0
```

DHCP sunucusu router'ın kendisi olduğu için alt arayüzlerde `ip helper-address` gerekmedi.

**Katman 2 ve Katman 3:** Katman 2 (veri bağı katmanı) MAC adresleriyle aynı ağ içinde çalışır; switch'ler bu katmandadır. Katman 3 (ağ katmanı) IP adresleriyle ağlar arasında çalışır; router'lar bu katmandadır. VLAN bir Katman 2 kavramı, VLAN'lar arası yönlendirme ise Katman 3 işidir.

**Neden bu mimariyi seçtik?** (1) Bütün güvenlik politikası tek bir cihazda (R-EDGE) toplanıyor; denetlemesi ve göstermesi kolay. (2) Packet Tracer'da 2960 switch'ler ve 2911 router ile iyi destekleniyor. (3) Küçük bir ofis için yeterli. Dezavantajı: VLAN'lar arası trafik router'a gidip geri döndüğü için yol uzuyor ve tek kablo bir darboğaz olabilir. Büyük bir ağda Layer 3 switch (SVI ile yönlendirme) daha uygun olurdu.

### Gerçek VLAN / IP tablomuz

| VLAN | Ad | Alt ağ | Ağ geçidi (R-EDGE) | Adresleme | Üyeler |
|---|---|---|---|---|---|
| 10 | ADMIN | 192.168.10.0/24 | 192.168.10.1 (G0/0.10) | DHCP .21–.254 | PC-ADM-01, PC-ADM-02 |
| 20 | FINANCE-HR | 192.168.20.0/24 | 192.168.20.1 (G0/0.20) | DHCP .21–.254 | PC-FIN-01 |
| 30 | ENG-IT | 192.168.30.0/24 | 192.168.30.1 (G0/0.30) | DHCP; PC-IT-ADMIN sabit .10 | PC-ENG-01, PC-IT-ADMIN |
| 40 | IOT | 192.168.40.0/24 | 192.168.40.1 (G0/0.40) | DHCP .21–.254 | 6 IoT cihazı (4 kablolu, 2 kablosuz) |
| 50 | GUEST | 192.168.50.0/24 | 192.168.50.1 (G0/0.50) | DHCP .21–.254 | LT-GUEST-01 (kablosuz) |
| 60 | SERVERS | 192.168.60.0/24 | 192.168.60.1 (G0/0.60) | Sabit | SRV-IOT .10, SRV-DNS .11 |
| 99 | MGMT | 192.168.99.0/24 | 192.168.99.1 (G0/0.99) | Sabit | SW-CORE .11, SW-FL1 .12, SW-FL2 .13 |
| 999 | NATIVE-PARK | — | — | — | Trunk native VLAN, kullanılmayan portlar |
| — | İnternet (sim.) | 198.51.100.0/24 | 198.51.100.1 (G0/1) | Sabit | SRV-INTERNET .10 |

Trunk'larda izin verilen VLAN'lar: 10, 20, 30, 40, 50, 60, 99; native VLAN 999.

<div class="pb"></div>

## D. Güvenlik

**ACL (Access Control List, erişim kontrol listesi):** Router'ın bir arayüzünden geçen paketleri sırayla kontrol eden kurallar listesi. Her kural `permit` (izin ver) ya da `deny` (reddet) der. Paket ilk eşleşen kurala göre işlenir; sonraki kurallara bakılmaz.

**Standart ACL:** Yalnızca kaynak IP adresine bakar (numara 1–99). Bizde: `access-list 10 permit host 192.168.30.10`, VTY hatlarına `access-class 10 in` ile uygulandı. Yalnızca BT yöneticisi SSH ile bağlanabilir.

**Genişletilmiş (extended) ACL:** Kaynak, hedef, protokol ve port numarasına bakar. Bizim beş ACL'imizin hepsi genişletilmiş ve isimli (ör. `ACL_IOT_IN`).

**Inbound / outbound:** Inbound ACL, paket arayüze *girerken* kontrol eder; outbound ACL, paket arayüzden *çıkarken* kontrol eder. ACL_GUEST_IN ve ACL_IOT_IN kaynağa yakın, girişte (inbound) duruyor; böylece istenmeyen trafik router'da daha yönlendirilmeden atılıyor. ACL_SERVERS_OUT ve ACL_MGMT_OUT hedefe yakın, çıkışta (outbound) duruyor; çünkü bu hedeflere birden fazla kaynaktan gelinebiliyor.

**Permit / deny / implicit deny:** Her ACL'nin sonunda görünmeyen bir `deny ip any any` vardır (implicit deny). Hiçbir satırla eşleşmeyen paket reddedilir. Biz bazı ACL'lerde bu satırı açıkça yazdık (ör. ACL_IOT_IN satır 40), böylece `show access-lists` çıktısında eşleşme sayısını görebiliyoruz.

**Wildcard mask:** ACL'de adres aralığını belirtmek için kullanılır; alt ağ maskesinin tersidir. 0 = "bu bit aynı olmalı", 1 = "bu bit fark etmez". `192.168.40.0 0.0.0.255` = 192.168.40.0–255 (bütün VLAN 40). `192.168.0.0 0.0.255.255` = 192.168 ile başlayan bütün iç ağlar. `host 192.168.60.10` = `192.168.60.10 0.0.0.0`.

**Durumsuz filtreleme (stateless):** Cisco'nun standart ve genişletilmiş ACL'leri bağlantı durumu tutmaz. İsteğe izin vermek cevabın geri gelmesine izin vermek anlamına gelmez; cevap da ayrı bir paket olarak geri dönüş yolundaki ACL'lerden geçmek zorundadır. Bu yüzden her akışı iki yönde düşündük. TCP için `established` anahtar kelimesi yaklaşık bir çözüm sağlar (ACK veya RST bayraklı paketlere izin verir); bunu ACL_INTERNET_IN'de kullandık.

**En az yetki (least privilege):** Her kullanıcı ya da cihaz yalnızca işi için gerekli erişime sahip olmalı. IoT cihazları yalnızca SRV-IOT ile konuşabiliyor.

**Ağ bölümleme (network segmentation):** Ağı güven seviyelerine göre ayrı bölgelere ayırmak. Bizde VLAN'lar ve aralarındaki ACL'ler.

**Kimlik doğrulama (authentication) ve yetkilendirme (authorization):** Kimlik doğrulama "sen kimsin?" sorusudur (ör. SSH'te `netadmin` kullanıcı adı ve şifresi, `login local`; IoT panosunda `iotadmin` girişi; Wi-Fi'da WPA2 anahtarı). Yetkilendirme "neye erişebilirsin?" sorusudur (ör. ACL 10 yalnızca 192.168.30.10'a SSH izni veriyor).

**Güvenlik duvarı (firewall) ve ACL farkı:** ACL basit, durumsuz paket filtresidir. Güvenlik duvarı genellikle durum tutar (stateful): bir isteğe izin verdiğinde cevabını otomatik olarak tanır; uygulama katmanını da inceleyebilir. Bizim projemizde gerçek bir güvenlik duvarı yok; ACL'lerle bunun basit bir karşılığını yaptık. Gelecek çalışma olarak durum tutan bir güvenlik duvarı öneriyoruz.

**Ağ yönetimi güvenliği:** (1) Telnet kapalı, yalnızca SSH (`transport input ssh`). (2) VTY ACL 10 ile yalnızca BT yöneticisi. (3) Yönetim adresleri ayrı VLAN 99'da ve ACL_MGMT_OUT ile korunuyor. (4) `enable secret` ve yerel kullanıcı hesabı. (5) Kullanılmayan portlar kapalı ve VLAN 999'da.

### Son ACL yapılandırmamız (R-EDGE)

```
ip access-list extended ACL_GUEST_IN        ! G0/0.50 in
 10 permit udp any any eq 67
 20 permit icmp 192.168.50.0 0.0.0.255 host 192.168.50.1 echo
 30 permit udp 192.168.50.0 0.0.0.255 host 192.168.60.11 eq 53
 40 deny ip 192.168.50.0 0.0.0.255 192.168.0.0 0.0.255.255
 50 permit ip 192.168.50.0 0.0.0.255 any
ip access-list extended ACL_IOT_IN          ! G0/0.40 in
 10 permit udp any any eq 67
 20 permit ip 192.168.40.0 0.0.0.255 host 192.168.60.10
 30 permit icmp 192.168.40.0 0.0.0.255 host 192.168.30.10 echo-reply
 40 deny ip any any
ip access-list extended ACL_SERVERS_OUT     ! G0/0.60 out
 10 permit tcp host 192.168.30.10 host 192.168.60.10 eq 80
 20 permit icmp host 192.168.30.10 host 192.168.60.10
 30 permit ip 192.168.40.0 0.0.0.255 host 192.168.60.10
 40 deny ip any host 192.168.60.10
 50 permit ip any any
ip access-list extended ACL_MGMT_OUT        ! G0/0.99 out
 10 permit ip host 192.168.30.10 192.168.99.0 0.0.0.255
 20 deny ip any any
ip access-list extended ACL_INTERNET_IN     ! G0/1 in
 10 permit tcp any 192.168.0.0 0.0.255.255 established
 20 permit icmp any 192.168.0.0 0.0.255.255 echo-reply
 30 permit icmp any 192.168.0.0 0.0.255.255 unreachable
 40 permit icmp any host 198.51.100.1 echo-reply
 50 deny ip any any
access-list 10 permit host 192.168.30.10    ! line vty 0 15: access-class 10 in
```

### Paket paket örnek 1 — izin verilen bağlantı: IOT-TEMP-01 → SRV-IOT (C-14)

1. IOT-TEMP-01 (ör. 192.168.40.2x) hedefin kendi alt ağında olmadığını görür, paketi ağ geçidine (192.168.40.1) gönderir.
2. SW-FL2 paketi access port Fa0/10'dan VLAN 40 olarak alır, trunk üzerinden 802.1Q etiketiyle SW-CORE'a, oradan R-EDGE'e iletir.
3. Paket R-EDGE'e G0/0.40 üzerinden **girer** → ACL_IOT_IN kontrol edilir. Satır 10 (DHCP) eşleşmez; satır 20 `permit ip 192.168.40.0 0.0.0.255 host 192.168.60.10` eşleşir → izin.
4. Router hedef ağı (192.168.60.0/24) doğrudan bağlı olarak bilir, paketi G0/0.60'tan **çıkarır** → ACL_SERVERS_OUT kontrol edilir. Satır 30 `permit ip 192.168.40.0 0.0.0.255 host 192.168.60.10` eşleşir → izin. Paket SRV-IOT'ye ulaşır.
5. Cevap SRV-IOT'den 192.168.40.2x'e gider: G0/0.60'a girerken ACL yok; G0/0.40'tan çıkarken ACL yok (ACL_IOT_IN yalnızca giriş yönünde). Cevap ulaşır → **Successful**.

### Paket paket örnek 2 — engellenen bağlantı: IOT-TEMP-01 → PC-FIN-01 (S-04)

1–2. Paket aynı şekilde R-EDGE'e G0/0.40'tan gelir.
3. ACL_IOT_IN: satır 10 eşleşmez (DHCP değil), satır 20 eşleşmez (hedef SRV-IOT değil), satır 30 eşleşmez (hedef 192.168.30.10 değil ve paket echo-reply değil), satır 40 `deny ip any any` eşleşir → **paket atılır**. Satır 40'ın sayacı bir artar.
4. Paket VLAN 20'ye hiç ulaşmaz → **Failed**. Ele geçirilmiş bir sensör bile Finans'a ulaşamaz.

### Paket paket örnek 3 — durumsuzluk: PC-ADM-01 → IOT-TEMP-01 ping (S-09)

İstek ADMIN VLAN'ından çıkar; G0/0.10'da ACL yok, G0/0.40 çıkışında ACL yok → istek sensöre **ulaşır**. Sensör `echo-reply` gönderir; cevap G0/0.40'tan girer → ACL_IOT_IN: satır 30 yalnızca 192.168.30.10'a giden echo-reply'a izin verir, hedef 192.168.10.x olduğu için eşleşmez → satır 40 → **cevap atılır**. Sonuç: ping başarısız. BT yöneticisinin ping'i (C-12) ise satır 30 sayesinde başarılı.

<div class="pb"></div>

## E. IoT temelleri ve projeye entegrasyonu

| Kavram | Tanım | Projemizde |
|---|---|---|
| Internet of Things | Fiziksel nesnelerin sensör ve aktüatörlerle ağa bağlanıp veri alışverişi yapması. | 6 akıllı cihaz + IoT sunucusu. |
| Sensör | Fiziksel bir büyüklüğü ölçüp veriye çeviren cihaz. | IOT-MOTION-01 (hareket), IOT-TEMP-01 (sıcaklık), IOT-SMOKE-01 (duman). |
| Aktüatör | Gelen komutla fiziksel bir eylem yapan cihaz. | IOT-LIGHT-01 (lamba), IOT-AC-01 (klima), IOT-SIREN-01 (siren). |
| Controller (denetleyici) | Sensör verisine göre karar verip aktüatöre komut gönderen birim. | Bizde ayrı bir denetleyici yok; kararları SRV-IOT'nin kural motoru veriyor. |
| IoT Server | Cihazların kaydolduğu, kuralların çalıştığı ve panonun sunulduğu sunucu. | SRV-IOT 192.168.60.10, VLAN 60; IoT servisi açık, kullanıcı `iotadmin`. |
| IoT Gateway | Farklı protokolleri IP ağına çeviren ara cihaz. | Kullanmadık; cihazlarımız doğrudan IP konuşuyor. Packet Tracer'daki "Home Gateway" yerine merkezi sunucu seçtik çünkü kurallar router ve ACL'lerden geçsin istedik. |
| Remote Device Registration | Cihazın IoT sunucusuna IP adresi ve kullanıcı bilgisiyle kaydolması. | Her cihazda Config → IoT Server → Remote Server: 192.168.60.10 (C-09). |
| Sensing | Algılama. | Hareket, sıcaklık, duman değeri. |
| Connectivity | Verinin ağ üzerinden taşınması. | Wi-Fi (OFFICE-IOT, WPA2) ve kablo; VLAN 40 → R-EDGE → VLAN 60, TCP 31000. |
| Processing | Verinin kurallara göre işlenmesi. | SRV-IOT'deki 6 IF-THEN kuralı. |
| Actuation | Eyleme geçme. | Lamba açılır, klima çalışır, siren öter. |
| Visualization | Durumun kullanıcıya gösterilmesi. | SRV-IOT web panosu (http://iot.office.local), yalnızca BT yöneticisi açabilir. |
| IoT güvenliği | Zayıf cihazların ağın geri kalanını riske atmaması. | VLAN 40 izolasyonu + ACL_IOT_IN + ACL_SERVERS_OUT; I-06 negatif kontrol. |
| Akıllı ofis otomasyonu | Ofisteki aydınlatma, iklim ve güvenliğin otomatik yönetimi. | Üç senaryomuz. |

### Senaryo 1 — Hareketle akıllı aydınlatma (S1)

- **Cihazlar:** IOT-MOTION-01 → SRV-IOT → IOT-LIGHT-01. İkisi de kablosuz (AP-IOT, SSID OFFICE-IOT).
- **Kurallar:** `S1_LIGHT_ON: IF IOT-MOTION-01 On is true THEN IOT-LIGHT-01 Status = On`; `S1_LIGHT_OFF: IF ... On is false THEN Status = Off`.
- **Tetikleme:** Packet Tracer'da Alt (Mac'te Option) tuşuna basılı tutup fareyi hareket sensörünün üzerinde gezdirmek.
- **Ölçülen sonuç (I-01):** sensör durumu 0 → 1, lamba durumu 0 → 2 (On); hareket bittikten yaklaşık 5 saniye sonra lamba kapandı.
- **Not:** S1_LIGHT_OFF kuralı, hareket yokken panodan verilen "On" komutunu hemen geri alıyor. Bu yüzden I-04 testinde bu kuralı geçici olarak kapattık, sonra tekrar açtık.

### Senaryo 2 — Sıcaklık ve klima (S2)

- **Cihazlar:** IOT-TEMP-01 → SRV-IOT → IOT-AC-01, ikisi de kablolu (SW-FL2 Fa0/10–11).
- **Kurallar:** `S2_AC_ON: IF Temperature > 26 °C THEN AC On`; `S2_AC_OFF: IF Temperature < 24 °C THEN AC Off`. Aradaki 2 derecelik boşluk histerezis (hysteresis): klimanın sürekli açılıp kapanmasını önler.
- **Ölçülen sonuç (I-02):** ortam sıcaklığı yaklaşık 42 °C'ye çıkarıldığında panoda klima açık (41,2 °C); 23,2 °C'de kapalı.
- **Sapma:** Sıcaklığı Packet Tracer'ın Environment penceresinden değil, betik (script) arayüzünden yükselttik. Bunu raporda belirttik.

### Senaryo 3 — Duman ve siren (S3)

- **Cihazlar:** IOT-SMOKE-01 → SRV-IOT → IOT-SIREN-01, kablolu (SW-FL2 Fa0/12–13).
- **Kurallar:** `S3_SIREN_ON: IF Alarm is true THEN Siren On`; `S3_SIREN_OFF: IF Alarm is false THEN Siren Off`.
- **Ölçülen sonuç (I-03):** duman seviyesi %52'de dedektör alarm verdi ve siren çaldı; %37,7'de alarm kalktı ve siren sustu. (Dedektör yaklaşık %50 civarında tetikleniyor; %40 yetmedi.)
- **Sapma:** Duman seviyesi de betik arayüzüyle değiştirildi.

**Neden sensör ve aktüatör doğrudan konuşmuyor?** Packet Tracer'da kurallar SRV-IOT'de çalışır. Sensör durumunu sunucuya bildirir, sunucu kuralı değerlendirip aktüatöre komut gönderir. SRV-IOT VLAN 60'ta olduğu için bu trafik R-EDGE'den ve ACL'lerden geçer. I-05 testinde Simülasyon modunda bu yolu gördük: IOT-MOTION-01 → AP-IOT → SW-FL2 → SW-CORE → R-EDGE → SW-CORE → SRV-IOT, ardından SRV-IOT → … → R-EDGE → … → AP-IOT → IOT-LIGHT-01.

<div class="pb"></div>

## F. SENG423 ders konularıyla ilişki

| Ders | Konu | Projede uyguladığımız | Sadece karşılaştırma / gelecek çalışma |
|---|---|---|---|
| 1. ders | IoT temelleri, WSN, sensörler ve aktüatörler | 3 sensör + 3 aktüatör; algılama → eyleme geçme döngüsü. | Gerçek bir kablosuz sensör ağı (WSN; çok atlamalı, pil kısıtlı düğümler) kurmadık; kablosuz cihazlarımız tek bir AP'ye bağlı. |
| 2. ders | IoT mimarileri, fiziksel cihazlar, bağlantı, Edge/Fog/Cloud | Katmanlı mimari: cihaz katmanı (VLAN 40), ağ katmanı (switch/router), işleme katmanı (SRV-IOT), uygulama (pano). İşleme yerel sunucuda, yani bir tür yerinde (on-premise) merkezi işleme. | Edge, fog ya da cloud bilişim uygulamadık. Kurallar bulutta değil ofis içindeki sunucuda. |
| 3. ders | İletişim protokolleri: HTTP, CoAP, MQTT, AMQP | HTTP (pano, intranet, web), Packet Tracer'ın IoT protokolü (TCP 31000), DHCP, DNS, SSH, ICMP. | MQTT, CoAP ve AMQP kullanmadık. Bunları karşılaştırma olarak anlatabiliriz: MQTT yayınla/abone ol (publish/subscribe) modeliyle bir broker üzerinden çalışır, hafiftir; CoAP UDP üzerinde REST benzeri; AMQP kurumsal mesaj kuyruğu. |
| 4. ders | IoT dağıtım seviyeleri, akıllı ev ve ofis uygulamaları | Akıllı ofis: aydınlatma, iklimlendirme, yangın alarmı. Yerel bir sunucuda depolama ve analiz yapan, tek bir yerel ağa sahip yapı. Ders notlarındaki dağıtım seviyelerinin alt basamaklarına yakın. | Bulut depolama, çoklu düğüm ve bulut tabanlı analiz içeren üst seviyeler uygulanmadı. |
| 5. ders | NGIoT, veri akışları, synopsis yapıları, CEP | Sensörler sürekli değer üretiyor (bir veri akışı); IF-THEN kuralları basit, tek olaylı bir olay işleme. | Gerçek CEP (karmaşık olay işleme: birden fazla olayı zaman penceresinde ilişkilendirme), synopsis yapıları (örnekleme, histogram, sketch) ve Edge AI uygulanmadı. Gelecek çalışma olarak, ör. "duman + sıcaklık birlikte yükselirse yangın" kuralı CEP örneği olabilir. |

**Kural:** Hocaya "MQTT kullandık", "bulut kullandık" ya da "CEP yaptık" demeyin. Doğru ifade: "Packet Tracer'ın kendi IoT protokolünü ve HTTP'yi kullandık; MQTT ve CEP'i derste gördüğümüz alternatifler olarak biliyoruz."

<div class="pb"></div>

## G. Test ve değerlendirme

**Temel (baseline) ağ:** `G6_baseline_flat.pkt`. Aynı 21 cihaz, tek alt ağ 192.168.1.0/24, VLAN yok, ACL yok. Karşılaştırma noktası.

**Bölümlenmiş (segmented) ağ:** `G6_final_segmented.pkt`. Son tasarımımız.

**Erişilebilirlik (reachability):** İzin verilmesi gereken akışların başarı oranı. Son tasarım: C-testleri 14/14.

**İzolasyon (isolation):** Engellenmesi gereken akışların engellenme oranı. Son tasarım: S-01…S-13, 13/13. Düz ağ: 0/13 (bütün saldırı akışları geçti).

**Simüle bağlantı gecikmesi:** Packet Tracer Simülasyon modunda, Event List'teki "Time (sec)" sütunundan okunan, paketin hedefe varış zamanı. Gerçek dünya gecikmesi değil; Packet Tracer'ın simülasyon zamanıdır. "Constant Delay" ayarı açıkken atlama başına yaklaşık 1 ms.

**RTT (Round Trip Time):** Ping isteğinin gidip cevabının dönmesine kadar geçen süre. Realtime modunda 100 ping ile ölçtük. Bu değer Packet Tracer'ın kendi işlem hızına bağlı olduğu için gürültülüdür.

**Paket kaybı (packet loss):** Cevapsız kalan ping oranı. İlk ping'ler ARP çözümlemesi nedeniyle kaybolabilir; bunları "ısınma" (warm-up) olarak hariç tuttuk. Bütün yollarda kayıp %0.

**Atlama sayısı (hop count):** Paketin kaynak ile hedef arasında geçtiği ara cihaz sayısı.

**Test durumu (test case):** Kaynak, hedef, işlem, beklenen sonuç ve kanıt içeren tek bir test.

**Beklenen ve gerçek sonuç:** Beklenen sonucu test yapılmadan önce yazdık; gerçek sonucu Packet Tracer'da gözlemleyip çalışma kitabına kaydettik.

**ACL sayaçları:** `show access-lists` çıktısında her satırın yanında "(N match(es))" görünür. S-14 testinde her deny satırının sıfırdan büyük olduğunu gösterdik: GUEST 43, SERVERS 21, MGMT 18, INTERNET 7; ACL_IOT_IN deny satırı I-06 sırasında 32'den 127'ye çıktı.

**Realtime ve Simulation modu:** Realtime modunda ağ gerçek zamanlı çalışır; ping ve web tarayıcı kullanılır. Simulation modunda zaman durur, paketler adım adım ilerletilir ve her paketin hangi cihazdan geçtiği, hangi katmanda ne olduğu incelenebilir. Gecikmeyi ve IoT paket yolunu Simulation modunda ölçtük.

### Ölçülmüş sonuçlar

| Ölçüm | Düz ağ | Bölümlenmiş ağ | Nasıl ölçüldü |
|---|---|---|---|
| Erişilebilirlik (C-01…C-14) | ölçülmedi | 14/14 | ping, tracert, tarayıcı, ssh, pano |
| İzolasyon (S-01…S-13) | 0/13 | 13/13 | ping, ssh, tarayıcı, Simple PDU |
| IoT işlevi (I-01…I-06) | — | 6/6 | tetikleme + pano + Simulation |
| P1 ADM-01 → ADM-02 tek yön | 2 ms | 2 ms | Simulation Event List |
| P2 ADM-01 → FIN-01 | 2 ms | 6 ms | router'a gidip dönüş (+4 atlama) |
| P3 ADM-01 → ENG-01 | 4 ms | 6 ms | +2 atlama |
| P4 IOT-TEMP-01 → SRV-IOT | 3 ms | 5 ms | +2 atlama |
| P5 LT-GUEST-01 → SRV-INTERNET | 5 ms | 5 ms | iki ağda da router'dan geçiyor |
| 100 ping ort. RTT (P1/P2/P3/P5) | 0 / 3 / 1 / 161 ms | 1 / 1 / 0 / 27 ms | Realtime; kablolu yollarda fark yok, kablosuz P5 çok değişken |
| Paket kaybı | %0 | %0 | 100 ping |
| Kayıtlı senaryolar | — | SCN-REACH 7/7 Successful, SCN-ISOLATE 10/10 Failed | PDU listesi |

**Yorum:** Eklenen simülasyon süresi, router üzerinden geçen ekstra atlamalarla birebir örtüşüyor. P5 RTT'sinin düz ağda daha yüksek çıkması güvenliğin hızlandırdığı anlamına gelmez; kablosuz bağlantının Packet Tracer'daki rastgeleliğini gösterir. Bu yüzden ana sonucu simülasyon süresine dayandırıyoruz.

<div class="pb"></div>

## H. Cisco komutları (projede gerçekten kullandıklarımız)

| Komut | Nerede | Ne gösterir / neye bakılır |
|---|---|---|
| `show vlan brief` | Her switch | VLAN listesi ve hangi portun hangi VLAN'da olduğu. Fa0/5 → VLAN 20 gibi; kullanılmayan portlar VLAN 999'da. |
| `show interfaces trunk` | Her switch | Trunk portlar, native VLAN (999 olmalı), izin verilen VLAN'lar (10,20,30,40,50,60,99). |
| `show ip interface brief` | R-EDGE | Her alt arayüzün IP'si ve durumu; "up/up" olmalı. |
| `show running-config` | Her cihaz | Çalışan yapılandırmanın tamamı: alt arayüzler, DHCP havuzları, ACL'ler, VTY. |
| `show access-lists` | R-EDGE | Bütün ACL satırları ve eşleşme sayaçları. Test sonrası deny satırları > 0 olmalı. |
| `show ip dhcp binding` | R-EDGE | DHCP ile dağıtılan adresler ve MAC adresleri (C-05). |
| `show ip route` | R-EDGE | Yönlendirme tablosu: her VLAN için "C" (connected) ve "L" (local) satırları. Kanıt olarak kaydetmedik ama gösterim için kullanışlı. |
| `ping <ip>` | PC Komut İstemi | "Reply from <hedef>" = başarılı; "Reply from <ağ geçidi>: Destination host unreachable" = router ACL ile engelledi (misafir → Finans testinde görülen); "Request timed out" = cevap yok (ör. ilk ping'de ARP). |
| `tracert <ip>` | PC Komut İstemi | Geçilen router'lar. VLAN'lar arası trafikte 1. atlama ağ geçidi (.1). |
| `ipconfig /all` | PC Komut İstemi | DHCP ile gelen IP, maske, ağ geçidi, DNS. |
| `ssh -l netadmin 192.168.99.12` | PC-IT-ADMIN | SW-FL1'e SSH. PC-ENG-01'den denenirse "% Connection timed out" (S-07). |
| `show users` | Switch | Bağlı VTY oturumları (C-10 kanıtı). |
| `encapsulation dot1Q 20` | R-EDGE alt arayüzü | Alt arayüzü VLAN 20'ye bağlar. |
| `switchport mode trunk` / `switchport trunk native vlan 999` / `switchport trunk allowed vlan ...` | Switch | Trunk yapılandırması. |
| `switchport mode access` / `switchport access vlan 20` | Switch | Access port yapılandırması. |
| `ip access-group ACL_IOT_IN in` | R-EDGE alt arayüzü | ACL'yi arayüze ve yöne bağlar. |
| `access-class 10 in` / `transport input ssh` / `login local` | line vty 0 15 | Yönetim erişimini sınırlar. |

<div class="pb"></div>

## I. Hoca soruları ve model cevaplar

Her soruda önce İngilizce soru, kısa İngilizce cevap, ardından ayrıntılı Türkçe açıklama verilmiştir.

### Temel tanımlar

**1. What is a VLAN?**
*A logical broadcast domain created on a switch; devices in different VLANs cannot talk without a router.*
VLAN bir switch'i yazılımla bölerek ayrı ağlar oluşturur. Bizde 7 işlevsel VLAN var (10, 20, 30, 40, 50, 60, 99). Farklı VLAN'lar arasındaki her paket R-EDGE'e gitmek zorunda; orada ACL ile kontrol ediyoruz.

**2. What is the difference between an access port and a trunk port?**
*An access port carries one untagged VLAN; a trunk carries many VLANs with 802.1Q tags.*
Bilgisayarlar ve IoT cihazları access port'lara bağlı (ör. SW-FL2 Fa0/10, VLAN 40). Switch'ler arası ve router'a giden bağlantılar trunk; her çerçeve VLAN numarasını taşıyan bir etiketle gidiyor.

**3. What does 802.1Q do?**
*It inserts a 4-byte tag with a 12-bit VLAN ID into Ethernet frames on trunks.*
Etiket sayesinde trunk'ın karşı ucu çerçevenin hangi VLAN'a ait olduğunu bilir. R-EDGE'de `encapsulation dot1Q 40` komutu, VLAN 40 etiketli çerçeveleri G0/0.40 alt arayüzüne bağlar.

**4. What is a native VLAN and why did you change it?**
*The untagged VLAN on a trunk; we moved it from VLAN 1 to unused VLAN 999 to prevent VLAN hopping.*
Varsayılan native VLAN 1'dir ve saldırganlar çift etiketleme (double tagging) ile bu VLAN üzerinden başka VLAN'lara sızabilir. Native VLAN'ı hiçbir cihazın kullanmadığı VLAN 999 yaptık.

**5. What is a default gateway?**
*The router address a host uses to reach other subnets.*
Her VLAN'da .1 adresi. Örneğin PC-FIN-01'in ağ geçidi 192.168.20.1. C-03'teki tracert'te ilk atlama olarak 192.168.10.1 görüldü.

**6. What is DHCP and where does it run in your network?**
*It assigns IP settings automatically; it runs on R-EDGE with one pool per VLAN.*
R-EDGE'de her kullanıcı ve IoT VLAN'ı için havuz var; .1–.20 hariç tutuldu, adresler .21'den başlıyor. C-05'te bütün istemcilerin doğru adres, ağ geçidi ve DNS aldığını `ipconfig /all` ve `show ip dhcp binding` ile gösterdik.

**7. What is DNS used for in your project?**
*Name resolution: intranet.office.local, iot.office.local and www.publicweb.test.*
SRV-DNS 192.168.60.11. C-06'da intranet sayfasını isimle açtık. S-11'de misafir ismi çözebildi ama intranet sayfası açılmadı, çünkü ACL_GUEST_IN yalnızca DNS'e (UDP 53) izin veriyor.

**8. What is the difference between TCP and UDP?**
*TCP is connection-oriented and reliable; UDP is connectionless and lightweight.*
HTTP, SSH ve Packet Tracer IoT haberleşmesi TCP; DHCP ve DNS UDP kullanıyor. ACL'lerde bu ayrım önemli: ör. `permit udp ... eq 53` sadece DNS'e izin verir.

**9. What is ICMP?**
*The control and error protocol used by ping (echo / echo-reply).*
ACL'lerimizde ICMP mesaj türlerini ayrı ayrı yazdık: ACL_IOT_IN satır 30 yalnızca BT yöneticisine giden `echo-reply`a izin veriyor.

**10. What is SSH and why not Telnet?**
*SSH encrypts management sessions; Telnet sends passwords in clear text.*
Bütün IOS cihazlarında `transport input ssh` ve RSA anahtarları var. Telnet kapalı.

### Tasarım kararları

**11. Why did you choose router-on-a-stick?**
*It concentrates routing, DHCP and all ACLs in one device, which is simple to verify and demonstrate.*
Küçük bir ofis için yeterli; güvenlik politikası tek cihazda. Bedeli VLAN'lar arası trafiğin router'a gidip dönmesi; bunu ölçtük (+1 ms/atlama).

**12. Why not a Layer 3 switch?**
*It would be faster for inter-VLAN traffic, but ACLs would be spread over several devices; for 21 devices one router is enough.*
Daha büyük bir ağda Layer 3 switch ve SVI tercih ederdik. Bunu gelecek çalışma olarak yazdık.

**13. Why did you separate IoT devices into their own VLAN?**
*IoT devices are the weakest devices; isolation contains a compromised device.*
S-04, S-05, S-06 ve S-12 testleri ele geçirilmiş bir sensörün Finans'a, İnternet'e, Yönetim'e ve yönetim ağına ulaşamadığını gösterdi.

**14. Why is the IoT server in the server VLAN and not in the IoT VLAN?**
*So that every automation crosses R-EDGE and its ACLs, and the server is protected by ACL_SERVERS_OUT.*
Sunucu IoT VLAN'ında olsaydı, ele geçirilmiş bir sensör sunucuya ACL'siz ulaşırdı. Şimdi I-05'te gördüğümüz gibi her otomasyon paketi router'dan geçiyor.

**15. Why do you use a /24 for every VLAN?**
*It is simple and the third octet equals the VLAN ID; address efficiency was not a goal.*
192.168.X.0/24 ve X = VLAN numarası. Daha verimli bir plan için VLSM kullanılabilirdi, ama okunabilirlik daha önemliydi.

**16. Why are servers and the IT admin statically addressed?**
*ACLs refer to their exact addresses, so they must not change.*
ACL'lerde `host 192.168.30.10` ve `host 192.168.60.10` gibi tam adresler var. DHCP ile değişselerdi kurallar bozulurdu.

**17. What is VLAN 99 for?**
*Switch management (SVIs .11–.13), reachable only from the IT admin.*
ACL_MGMT_OUT ve VTY ACL 10 ile korunuyor. S-03, S-07, S-12 bunu doğruladı.

**18. Why did you add a simulated Internet server?**
*To test Internet access (C-07, C-08) and inbound blocking (S-13) without a real Internet.*
SRV-INTERNET 198.51.100.10 bir dokümantasyon adres aralığında. NAT yapmadık; bu bir sınırlama.

**19. How many devices does your network have and what are they?**
*21: 1 router, 3 switches, 2 access points, 3 servers, 6 PCs/laptop, 6 IoT devices.*
R-EDGE; SW-CORE, SW-FL1, SW-FL2; AP-GUEST, AP-IOT; SRV-IOT, SRV-DNS, SRV-INTERNET; PC-ADM-01/02, PC-FIN-01, PC-ENG-01, PC-IT-ADMIN, LT-GUEST-01; 6 IoT cihazı.

**20. Why did you put the AC and siren on cables but the motion sensor and light on Wi-Fi?**
*To show both wired and wireless IoT connectivity in the same VLAN.*
Kablosuz cihazlar AP-IOT üzerinden WPA2 ile bağlanıyor; ikisi de aynı VLAN 40'a düşüyor ve aynı ACL ile korunuyor.

### Router ve VLAN

**21. What happens to a packet from VLAN 10 to VLAN 20?**
*It goes to the gateway, up the trunk to R-EDGE G0/0.10, is routed to G0/0.20 and comes back down the trunk.*
Bu yüzden P2'de simülasyon süresi 2 ms'den 6 ms'ye çıktı: düz ağda aynı switch'te kalan paket artık router'a gidip geliyor.

**22. How would you check the trunks?**
*`show interfaces trunk` — native VLAN 999 and allowed VLANs 10,20,30,40,50,60,99.*
Çıktılar `06_Testing/show_outputs/FINAL_SW-*_show_interfaces_trunk.txt` dosyalarında.

**23. Why are unused ports shut down?**
*To stop anyone from plugging in and joining a network.*
Kullanılmayan portlar VLAN 999'da ve kapalı; bu fiziksel erişim güvenliği için temel bir önlem.

**24. What would happen if the trunk to R-EDGE failed?**
*All inter-VLAN traffic, DHCP and IoT automation would stop; same-VLAN traffic would continue.*
Bu, router-on-a-stick'in tek hata noktası (single point of failure). Gerçek bir ağda yedek bağlantı ya da ikinci router (HSRP) eklenebilir.

**25. Could two VLANs share the same subnet?**
*No; each VLAN must be its own subnet so the router can route between them.*
Router her alt arayüze farklı bir ağ atar; aynı ağ iki alt arayüzde olamaz.

### ACL ve güvenlik

**26. What is the difference between a standard and an extended ACL?**
*Standard matches only source IP; extended matches source, destination, protocol and port.*
VTY'de standart ACL 10, trafik filtrelemede beş genişletilmiş ACL kullandık.

**27. Why are ACL_GUEST_IN and ACL_IOT_IN inbound while ACL_SERVERS_OUT is outbound?**
*Inbound near the source drops unwanted traffic early; outbound near the destination protects it from all sources.*
SRV-IOT'ye birden fazla VLAN'dan gelinebildiği için tek bir çıkış ACL'si hepsini kapsıyor.

**28. What is the implicit deny?**
*An invisible `deny ip any any` at the end of every ACL.*
Eşleşmeyen her paket reddedilir. Sayaçları görmek için bazı ACL'lerde bu satırı açıkça yazdık.

**29. Explain wildcard mask 0.0.0.255.**
*The last octet can be anything: it matches a whole /24.*
`192.168.40.0 0.0.0.255` bütün IoT VLAN'ını kapsar.

**30. What does "stateless" mean for your ACLs and how did you handle it?**
*The router does not remember permitted requests, so replies are filtered separately; we checked both directions for every flow.*
Örnek: Admin'in IoT cihazına ping'i (S-09) istek yönünde geçer ama cevap ACL_IOT_IN'de reddedilir. BT yöneticisinin ping'i için satır 30'u bilerek ekledik.

**31. Why does the first line of ACL_GUEST_IN and ACL_IOT_IN permit UDP 67?**
*DHCP requests are broadcasts from 0.0.0.0; without this line clients could not get an address.*
İstemcinin henüz IP'si yokken gönderdiği DHCP Discover'ın kaynağı 0.0.0.0'dır; "192.168.40.0 0.0.0.255" ile eşleşmez. Bu yüzden `any any eq 67`.

**32. How does a guest reach the Internet but not internal networks?**
*ACL_GUEST_IN line 40 denies 192.168.0.0/16, then line 50 permits everything else.*
Sıra önemli: deny satırı permit'ten önce gelmeli. C-08 başarılı, S-01/S-02/S-03 engellendi.

**33. Why can the Finance PC open the intranet but not the IoT dashboard?**
*ACL_SERVERS_OUT line 40 denies everything to 192.168.60.10, and line 50 permits the rest (SRV-DNS).*
S-08'de tarayıcı "Request Timeout" verdi; intranet herkes için açık kaldı.

**34. How does ACL_INTERNET_IN allow web browsing but block inbound connections?**
*`permit tcp ... established` lets only replies with ACK/RST through; new SYN packets hit the deny.*
C-07'de web sayfası açıldı; S-13'te İnternet sunucusunun iç ağa ping'i engellendi.

**35. How did you prove the ACLs actually matched traffic?**
*`show access-lists` counters: every deny line > 0 after the tests.*
GUEST 43, SERVERS 21, MGMT 18, INTERNET 7; IOT 127 (I-06 sırasında).

**36. Is your ACL policy a firewall?**
*No. It is a stateless packet filter; a stateful firewall would track sessions and inspect applications.*
Bunu açıkça sınırlama olarak yazdık.

**37. What is the weakest point of your ACL_IOT_IN?**
*Line 20 permits all IP to SRV-IOT; it could be limited to TCP 31000, the protocol we observed.*
Bu bir iyileştirme fırsatı; daha dar bir kural ele geçirilmiş bir cihazın sunucuya saldırma yollarını azaltır.

### IoT

**38. What makes this an IoT project and not only a networking project?**
*It contains a full sensing → connectivity → processing → actuation → visualization pipeline with three working automations.*
Ağ tasarımı IoT cihazlarını güvenli kılmak için var; otomasyon da ağ üzerinden çalışıyor.

**39. Where are the automation rules executed?**
*On SRV-IOT (192.168.60.10), six IF-THEN rules.*
Sensör ve aktüatör sunucuya kayıtlı; kural motoru sunucuda.

**40. How do IoT devices register with the server?**
*Each device is configured with Remote Server 192.168.60.10 and the iotadmin account.*
C-09'da ACL'ler açıkken altı cihazın da panoda yeşil olduğunu gösterdik.

**41. Why does the AC rule have two thresholds (26 and 24 °C)?**
*Hysteresis: it prevents the AC from switching on and off constantly around one value.*
Tek eşik olsaydı sıcaklık 25,9 ile 26,1 arasında gidip gelirken klima sürekli açılıp kapanırdı.

**42. How did you prove that IoT traffic really crosses the router?**
*I-05 Simulation event list shows the path through R-EDGE; I-06 removing ACL line 20 stopped the automation.*
Bu iki test birlikte otomasyonun ACL'ye bağımlı olduğunu kanıtlıyor.

**43. Which IoT protocol does Packet Tracer use?**
*Its own protocol over TCP port 31000 (seen in Simulation mode).*
MQTT ya da CoAP değil. Bunu dürüstçe söylemeliyiz.

**44. Did you use MQTT or the cloud?**
*No. We used Packet Tracer's IoT server and HTTP; MQTT and cloud are discussed only as alternatives.*
MQTT bir broker ile yayınla/abone ol modeli kullanır; projemizde bulunmuyor.

**45. What would a real deployment need in addition?**
*Firmware updates, per-device authentication (802.1X / MUD), TLS, logging and a stateful firewall.*
Packet Tracer bunların çoğunu desteklemiyor; gelecek çalışma.

### Testlerin yorumu

**46. What does 0/13 in the baseline mean?**
*In the flat network all 13 attack flows succeeded; nothing was isolated.*
Aynı akışlar bölümlenmiş ağda 13/13 engellendi. Fark, segmentasyonun etkisi.

**47. Why is the reachability of the baseline "not measured"?**
*We only re-ran the 13 security flows on the baseline; in a flat network everything is reachable by design.*
Ölçmediğimiz bir değeri yazmadık.

**48. Why does P2 increase by 4 ms but P3 only by 2 ms?**
*Each extra hop adds about 1 ms; P2 gains four hops (to R-EDGE and back through SW-CORE and SW-FL1), P3 gains two.*
Düz ağda P2 aynı switch üzerinde kalıyordu; P3 zaten SW-CORE'dan geçiyordu.

**49. Is 6 ms a real network delay?**
*No, it is Packet Tracer simulation time; it is only valid for relative comparison.*
Gerçek ağda gecikme donanıma, kablo uzunluğuna ve yüke bağlıdır.

**50. Why was P5 RTT much higher in the baseline (161 ms vs 27 ms)?**
*Wireless timing in Packet Tracer is very noisy; it is not caused by the design.*
P5'in simülasyon süresi iki ağda da 5 ms. Bu yüzden ana sonucu simülasyon süresine dayandırdık.

**51. What is a negative control and which one did you do?**
*A test that removes a component to show it matters; in I-06 we removed ACL_IOT_IN line 20.*
Cihazlar sunucuyla bağlantıyı kaybetti, pano boşaldı, lamba yanmadı; satırı geri ekleyince düzeldi.

**52. How do you know your results are not fabricated?**
*Every result has a screenshot or CLI capture in 07_Screenshots and 06_Testing/show_outputs, and both .pkt files can be re-opened and replayed.*
SCN-REACH ve SCN-ISOLATE senaryoları dosyaya kayıtlı; hoca isterse canlı oynatabiliriz.

### Eleştirel sorular

**53. What are the main limitations of your project?**
*Stateless ACLs, simulated timing, no NAT, single point of failure at R-EDGE, and two IoT triggers done via scripting.*
Sıcaklık ve duman tetiklemesini Packet Tracer'ın betik arayüzüyle yaptık; Environment penceresinden yapmadık. Bunu raporda yazdık.

**54. If you had more time, what would you change first?**
*Narrow ACL_IOT_IN to TCP 31000, add a Layer 3 switch or redundancy, and add NAT and a stateful firewall.*
Ayrıca 802.1X ile cihaz kimlik doğrulaması ve merkezi loglama (syslog).

**55. Why did you validate statically before using Packet Tracer?**
*To catch policy mistakes early; the static check found one design gap (inbound Internet) that we fixed.*
Statik analiz bir simülasyon değil; ama hataları erken bulmamızı sağladı. Asıl kanıt Packet Tracer testleri.

<div class="pb"></div>

## J. Sınav günü özeti

**Topoloji:** R-EDGE (ISR 2911) — tek trunk — SW-CORE (2960) — SW-FL1 (Kat 1) ve SW-FL2 (Kat 2). Sunucular SW-CORE'da. AP-GUEST SW-FL1'de, AP-IOT SW-FL2'de. R-EDGE G0/1 → SRV-INTERNET.

**VLAN'lar:** 10 ADMIN · 20 FINANCE-HR · 30 ENG-IT · 40 IOT · 50 GUEST · 60 SERVERS · 99 MGMT · 999 native/park.

**Adresler:** 192.168.VLAN.0/24, ağ geçidi .1, DHCP .21–.254. PC-IT-ADMIN .30.10 · SRV-IOT .60.10 · SRV-DNS .60.11 · switch'ler .99.11/.12/.13 · İnternet 198.51.100.10.

**ACL rolleri:** GUEST_IN = yalnızca İnternet · IOT_IN = yalnızca SRV-IOT · SERVERS_OUT = SRV-IOT'ye yalnızca IoT + BT · MGMT_OUT = yönetim yalnızca BT · INTERNET_IN = yalnızca dönüş trafiği · VTY ACL 10 = SSH yalnızca 192.168.30.10.

**IoT veri akışı:** sensör → (Wi-Fi/kablo, VLAN 40) → R-EDGE ACL_IOT_IN → ACL_SERVERS_OUT → SRV-IOT kuralı → R-EDGE → aktüatör. Pano: http://iot.office.local, yalnızca BT.

**Sonuçlar:** 34/34 · C 14/14 · S 14/14 · I 6/6 · düz ağ izolasyon 0/13 · P2 2→6 ms · +1 ms/atlama · kayıp %0 · SCN-REACH 7/7 · SCN-ISOLATE 10/10 engellendi.

**Komutlar:** `show vlan brief` · `show interfaces trunk` · `show ip interface brief` · `show access-lists` · `show ip dhcp binding` · `show running-config` · `ping` · `tracert` · `ipconfig /all` · `ssh -l netadmin 192.168.99.12`.

### Herkesin bilmesi gereken 20 bilgi

1. Proje: 21 cihazlık akıllı ofis ağı, Packet Tracer 9.0.1.
2. 7 işlevsel VLAN + VLAN 999 (native ve kullanılmayan portlar).
3. VLAN numarası = IP'nin üçüncü okteti; ağ geçidi her zaman .1.
4. VLAN'lar arası yönlendirme: router-on-a-stick, R-EDGE G0/0 alt arayüzleri.
5. DHCP R-EDGE'de; DNS SRV-DNS 192.168.60.11'de.
6. Beş genişletilmiş ACL + VTY için standart ACL 10.
7. IoT cihazları yalnızca SRV-IOT (192.168.60.10) ile konuşabilir.
8. Misafirler yalnızca İnternet'e (ve DNS'e) erişebilir.
9. Yönetim (VLAN 99, SSH) yalnızca PC-IT-ADMIN 192.168.30.10'dan.
10. ACL'ler durumsuz: istek ve cevabı ayrı ayrı kontrol ettik.
11. Her ACL'nin sonunda implicit deny var.
12. Üç senaryo: hareket → lamba, sıcaklık → klima (26/24 °C), duman → siren.
13. Kurallar SRV-IOT'de çalışıyor; her otomasyon router'dan geçiyor (I-05).
14. I-06 negatif kontrol: ACL_IOT_IN satır 20 silinince otomasyon durdu.
15. 34 testin 34'ü başarılı (14 + 14 + 6).
16. Düz ağda 13 saldırı akışının 0'ı, bizim ağımızda 13'ü engellendi.
17. Gecikme Simulation modunda ölçüldü; router başına +1 ms (P2 2 → 6 ms).
18. Bu süreler simülasyon zamanı, gerçek gecikme değil.
19. MQTT, CoAP, bulut, CEP kullanmadık; bunlar karşılaştırma ve gelecek çalışma.
20. Sınırlamalar: durumsuz ACL, NAT yok, R-EDGE tek hata noktası, sıcaklık/duman betik ile tetiklendi.

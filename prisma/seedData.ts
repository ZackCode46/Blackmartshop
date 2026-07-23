/**
 * Data komponen/alat elektronik untuk seed. Dipisah dari seed.ts biar
 * gampang ditambah/diedit tanpa ganggu logic seeding-nya.
 *
 * `image` diisi HANYA untuk produk yang fotonya beneran ada di /public
 * (foto lama kamu yang selamat dari reset). Sisanya dibiarkan undefined —
 * frontend (ProductCard, dst) sudah otomatis fallback ke /placeholder.jpg
 * kalau image kosong, jadi tidak ada foto asal-asalan yang saya karang.
 */

export interface SeedProduct {
  name: string
  price: number
  stock: number
  description: string
  image?: string
  category: string
}

const boards: SeedProduct[] = [
  { name: "ESP32 DevKit V1", price: 65000, stock: 50, image: "/esp32.jpg", description: "Mikrokontroller WiFi + Bluetooth, cocok untuk proyek IoT.", category: "Mikrokontroller" },
  { name: "ESP32-WROOM-32", price: 70000, stock: 40, image: "/esp32wroom.jpg", description: "Modul ESP32 varian WROOM, dual-core, WiFi+BT.", category: "Mikrokontroller" },
  { name: "ESP32-C3 Mini", price: 58000, stock: 35, image: "/esp32c3mini.jpg", description: "ESP32-C3 RISC-V single core, ukuran mini.", category: "Mikrokontroller" },
  { name: "ESP32 FireBeetle", price: 95000, stock: 20, image: "/Esp32Firebeetle.jpg", description: "Board ESP32 low-power dari DFRobot, cocok battery-powered project.", category: "Mikrokontroller" },
  { name: "Arduino Uno R3", price: 120000, stock: 30, image: "/arduinouno.jpg", description: "Board mikrokontroller paling populer untuk pemula.", category: "Mikrokontroller" },
  { name: "Arduino (Generic Clone)", price: 85000, stock: 25, image: "/arduino.jpg", description: "Board kompatibel Arduino Uno, harga lebih terjangkau.", category: "Mikrokontroller" },
  { name: "Arduino Nano", price: 55000, stock: 40, description: "Versi mini Arduino Uno, cocok proyek ringkas.", category: "Mikrokontroller" },
  { name: "Arduino Mega 2560", price: 145000, stock: 15, description: "Arduino dengan I/O pin lebih banyak untuk proyek kompleks.", category: "Mikrokontroller" },
  { name: "Arduino Pro Mini", price: 40000, stock: 30, description: "Board Arduino ultra ringkas tanpa USB onboard.", category: "Mikrokontroller" },
  { name: "STM32 Blue Pill", price: 45000, stock: 40, image: "/stm32.jpg", description: "Board STM32F103, ARM Cortex-M3, performa tinggi harga murah.", category: "Mikrokontroller" },
  { name: "STM32 Black Pill", price: 50000, stock: 25, description: "STM32F411, lebih cepat dari Blue Pill.", category: "Mikrokontroller" },
  { name: "Raspberry Pi Pico", price: 55000, stock: 45, image: "/rapsberrypi2040.jpg", description: "Mikrokontroller dual-core RP2040, murah dan bertenaga.", category: "Mikrokontroller" },
  { name: "Raspberry Pi Pico W", price: 75000, stock: 30, description: "Raspberry Pi Pico dengan WiFi built-in.", category: "Mikrokontroller" },
  { name: "Raspberry Pi 4 Model B 4GB", price: 950000, stock: 10, description: "Single board computer untuk proyek berat/server mini.", category: "Mikrokontroller" },
  { name: "Raspberry Pi Zero 2W", price: 320000, stock: 15, description: "SBC mini dengan WiFi, cocok proyek portable.", category: "Mikrokontroller" },
  { name: "ATtiny85", price: 15000, stock: 60, description: "Mikrokontroller super mini 8-pin.", category: "Mikrokontroller" },
  { name: "NodeMCU ESP8266", price: 48000, stock: 50, description: "Modul WiFi populer berbasis ESP8266.", category: "Mikrokontroller" },
  { name: "Wemos D1 Mini", price: 42000, stock: 45, description: "Board ESP8266 ukuran mini, banyak dipakai proyek IoT hobi.", category: "Mikrokontroller" },
  { name: "Teensy 4.0", price: 210000, stock: 12, description: "Mikrokontroller ARM Cortex-M7 600MHz, sangat cepat.", category: "Mikrokontroller" },
  { name: "BeagleBone Black", price: 680000, stock: 8, description: "SBC untuk proyek embedded Linux tingkat lanjut.", category: "Mikrokontroller" },
]

const sensors: SeedProduct[] = [
  { name: "Sensor Ultrasonik HC-SR04", price: 15000, stock: 80, description: "Sensor jarak ultrasonik untuk robotika.", category: "Sensor" },
  { name: "Sensor PIR HC-SR501", price: 12000, stock: 70, description: "Sensor gerak inframerah pasif.", category: "Sensor" },
  { name: "Sensor Suhu & Kelembaban DHT11", price: 18000, stock: 60, description: "Sensor suhu & kelembaban akurasi standar.", category: "Sensor" },
  { name: "Sensor Suhu & Kelembaban DHT22", price: 35000, stock: 40, description: "Sensor suhu & kelembaban akurasi lebih tinggi dari DHT11.", category: "Sensor" },
  { name: "Sensor Gas MQ-2", price: 20000, stock: 50, description: "Sensor gas mudah terbakar & asap.", category: "Sensor" },
  { name: "Sensor Gas MQ-135", price: 22000, stock: 45, description: "Sensor kualitas udara & gas berbahaya.", category: "Sensor" },
  { name: "Sensor Inframerah IR Obstacle", price: 8000, stock: 90, description: "Sensor penghalang untuk robot line follower.", category: "Sensor" },
  { name: "Sensor Cahaya LDR", price: 5000, stock: 100, description: "Photoresistor untuk mendeteksi intensitas cahaya.", category: "Sensor" },
  { name: "Sensor Hall Effect A3144", price: 6000, stock: 80, description: "Sensor medan magnet untuk deteksi kecepatan/posisi.", category: "Sensor" },
  { name: "Sensor Gyroscope & Accelerometer MPU6050", price: 25000, stock: 55, description: "IMU 6-axis untuk proyek keseimbangan/robotika.", category: "Sensor" },
  { name: "Modul RTC DS3231", price: 20000, stock: 50, description: "Real Time Clock presisi tinggi dengan backup baterai.", category: "Sensor" },
  { name: "Sensor Suara / Sound Detector", price: 10000, stock: 60, description: "Modul deteksi level suara/kebisingan.", category: "Sensor" },
  { name: "Sensor Water Level", price: 9000, stock: 55, description: "Sensor ketinggian air sederhana.", category: "Sensor" },
  { name: "Sensor Kelembaban Tanah (Soil Moisture)", price: 8000, stock: 70, description: "Sensor kelembaban tanah untuk sistem irigasi otomatis.", category: "Sensor" },
  { name: "Sensor Api / Flame Sensor", price: 9000, stock: 50, description: "Mendeteksi keberadaan api/nyala.", category: "Sensor" },
  { name: "Sensor Warna TCS230", price: 32000, stock: 25, description: "Sensor pengenal warna untuk sorting/robotika.", category: "Sensor" },
  { name: "Sensor Tekanan BMP280", price: 24000, stock: 40, description: "Sensor tekanan udara & ketinggian (altitude).", category: "Sensor" },
  { name: "Sensor Jarak VL53L0X (ToF)", price: 45000, stock: 30, description: "Sensor jarak laser Time-of-Flight presisi tinggi.", category: "Sensor" },
  { name: "Sensor Arus ACS712", price: 22000, stock: 35, description: "Sensor arus untuk monitoring konsumsi listrik.", category: "Sensor" },
  { name: "Sensor Sentuh TTP223", price: 6000, stock: 90, description: "Modul touch sensor kapasitif single-pad.", category: "Sensor" },
  { name: "Sensor Detak Jantung Pulse Sensor", price: 65000, stock: 15, description: "Sensor optik untuk mengukur detak jantung.", category: "Sensor" },
  { name: "Sensor Getaran SW-420", price: 7000, stock: 60, description: "Modul deteksi getaran/guncangan.", category: "Sensor" },
  { name: "Sensor Rotary Encoder KY-040", price: 11000, stock: 50, description: "Encoder putar untuk input navigasi/knob.", category: "Sensor" },
  { name: "Sensor Barcode/QR Scanner Module", price: 180000, stock: 8, description: "Modul pemindai barcode & QR code.", category: "Sensor" },
  { name: "Sensor Gas MQ-7 (CO)", price: 21000, stock: 40, description: "Sensor karbon monoksida.", category: "Sensor" },
  { name: "Sensor UV GY-8511", price: 28000, stock: 25, description: "Sensor intensitas sinar ultraviolet.", category: "Sensor" },
  { name: "Sensor Kompas HMC5883L", price: 26000, stock: 30, description: "Sensor magnetometer 3-axis untuk kompas digital.", category: "Sensor" },
  { name: "Modul Kamera OV2640", price: 85000, stock: 20, description: "Modul kamera 2MP, kompatibel ESP32-CAM.", category: "Sensor" },
  { name: "Sensor Berat Load Cell + HX711", price: 30000, stock: 35, description: "Load cell 5kg + modul ADC HX711 untuk timbangan digital.", category: "Sensor" },
  { name: "Sensor Jarak Sharp GP2Y0A21", price: 55000, stock: 20, description: "Sensor jarak infrared analog, jangkauan 10-80cm.", category: "Sensor" },
  { name: "Sensor Kompas Digital QMC5883L", price: 24000, stock: 30, description: "Sensor magnetometer 3-axis kompatibel HMC5883L.", category: "Sensor" },
  { name: "Sensor Getar Piezo Buzzer", price: 4000, stock: 90, description: "Buzzer piezo pasif untuk indikator suara.", category: "Sensor" },
  { name: "Buzzer Aktif 5V", price: 5000, stock: 90, description: "Buzzer aktif, tinggal beri tegangan langsung berbunyi.", category: "Sensor" },
  { name: "Sensor Curah Hujan (Rain Sensor)", price: 12000, stock: 40, description: "Sensor deteksi air hujan untuk sistem monitoring cuaca.", category: "Sensor" },
  { name: "Sensor Tegangan DC Voltage Sensor", price: 6000, stock: 55, description: "Modul pembagi tegangan untuk membaca tegangan DC via ADC.", category: "Sensor" },
  { name: "Sensor Line Follower Array (5 channel)", price: 28000, stock: 25, description: "Array sensor infrared untuk robot line follower.", category: "Sensor" },
  { name: "Sensor Jarak Infrared Sharp GP2Y0A02", price: 65000, stock: 15, description: "Sensor jarak infrared jangkauan jauh 20-150cm.", category: "Sensor" },
  { name: "Modul Sensor Fingerprint R307", price: 120000, stock: 15, description: "Modul sensor sidik jari untuk sistem akses.", category: "Sensor" },
  { name: "Sensor Proximity Inductive LJ12A3", price: 18000, stock: 30, description: "Sensor proximity induktif untuk deteksi logam.", category: "Sensor" },
]

const passiveComponents: SeedProduct[] = [
  ...["47Ω", "100Ω", "220Ω", "330Ω", "470Ω", "560Ω", "680Ω", "820Ω", "1kΩ", "1.5kΩ", "2.2kΩ", "3.3kΩ", "4.7kΩ", "5.6kΩ", "6.8kΩ", "8.2kΩ", "10kΩ", "22kΩ", "47kΩ", "100kΩ", "220kΩ", "470kΩ", "1MΩ"].map((v) => ({
    name: `Resistor ${v} 1/4W (isi 20)`,
    price: 3000,
    stock: 150,
    description: `Resistor karbon film ${v}, toleransi 5%, isi 20 pcs.`,
    category: "Komponen Pasif",
  })),
  ...["100nF", "1uF", "4.7uF", "10uF", "47uF", "100uF", "220uF", "470uF", "1000uF", "2200uF"].map((v) => ({
    name: `Kapasitor Elektrolit ${v}`,
    price: 2000,
    stock: 120,
    description: `Kapasitor elektrolit ${v}, untuk filter & decoupling.`,
    category: "Komponen Pasif",
  })),
  ...["10pF", "22pF", "33pF", "100pF", "1nF", "10nF", "100nF"].map((v) => ({
    name: `Kapasitor Keramik ${v}`,
    price: 1500,
    stock: 150,
    description: `Kapasitor keramik ${v}, non-polar.`,
    category: "Komponen Pasif",
  })),
  { name: "Trimpot / Potensiometer 10K", price: 4000, stock: 80, description: "Potensiometer trimmer 10K untuk kalibrasi rangkaian.", category: "Komponen Pasif" },
  { name: "Trimpot / Potensiometer 100K", price: 4000, stock: 70, description: "Potensiometer trimmer 100K.", category: "Komponen Pasif" },
  { name: "Potensiometer Putar 10K (dengan knob)", price: 8000, stock: 60, description: "Potensiometer rotary dengan knob plastik.", category: "Komponen Pasif" },
  { name: "Potensiometer Putar 50K (dengan knob)", price: 8000, stock: 55, description: "Potensiometer rotary 50K dengan knob plastik.", category: "Komponen Pasif" },
  { name: "Induktor 100uH", price: 3000, stock: 70, description: "Induktor untuk rangkaian filter/power supply.", category: "Komponen Pasif" },
  { name: "Induktor 1mH", price: 3500, stock: 50, description: "Induktor toroid untuk rangkaian filter daya.", category: "Komponen Pasif" },
  { name: "Dioda 1N4001 (isi 10)", price: 5000, stock: 100, description: "Dioda rectifier general purpose, isi 10 pcs.", category: "Komponen Pasif" },
  { name: "Dioda 1N4007 (isi 10)", price: 5000, stock: 90, description: "Dioda rectifier tegangan tinggi, isi 10 pcs.", category: "Komponen Pasif" },
  { name: "Dioda 1N4148 (isi 10)", price: 4000, stock: 100, description: "Dioda switching kecepatan tinggi, isi 10 pcs.", category: "Komponen Pasif" },
  { name: "Dioda Zener 5.1V (isi 10)", price: 6000, stock: 70, description: "Dioda zener untuk regulasi tegangan, isi 10 pcs.", category: "Komponen Pasif" },
  { name: "Dioda Zener 3.3V (isi 10)", price: 6000, stock: 65, description: "Dioda zener 3.3V, isi 10 pcs.", category: "Komponen Pasif" },
  { name: "Dioda Schottky 1N5819 (isi 10)", price: 7000, stock: 60, description: "Dioda Schottky drop tegangan rendah, isi 10 pcs.", category: "Komponen Pasif" },
  { name: "Transistor NPN 2N2222 (isi 10)", price: 8000, stock: 80, description: "Transistor NPN general purpose, isi 10 pcs.", category: "Komponen Pasif" },
  { name: "Transistor NPN BC547 (isi 10)", price: 7000, stock: 90, description: "Transistor NPN populer untuk switching kecil, isi 10 pcs.", category: "Komponen Pasif" },
  { name: "Transistor PNP BC557 (isi 10)", price: 7000, stock: 75, description: "Transistor PNP komplemen BC547, isi 10 pcs.", category: "Komponen Pasif" },
  { name: "Transistor Daya TIP122 (isi 5)", price: 12000, stock: 40, description: "Transistor darlington NPN untuk beban arus lebih besar.", category: "Komponen Pasif" },
  { name: "MOSFET IRF540N", price: 9000, stock: 60, description: "MOSFET N-channel untuk switching daya tinggi.", category: "Komponen Pasif" },
  { name: "MOSFET IRFZ44N", price: 9000, stock: 55, description: "MOSFET N-channel logic-level, populer untuk driver motor.", category: "Komponen Pasif" },
  { name: "Crystal Oscillator 16MHz", price: 3500, stock: 60, description: "Kristal osilator untuk clock mikrokontroller.", category: "Komponen Pasif" },
  { name: "Crystal Oscillator 8MHz", price: 3500, stock: 55, description: "Kristal osilator 8MHz.", category: "Komponen Pasif" },
  { name: "Fuse / Sekring 1A (isi 10)", price: 5000, stock: 70, description: "Sekring kaca untuk proteksi rangkaian, isi 10 pcs.", category: "Komponen Pasif" },
]

const displaysAndLeds: SeedProduct[] = [
  { name: "LED 5mm Merah (10 pcs)", price: 5000, stock: 200, image: "/ledmerah.jpg", description: "LED indikator standar 5mm warna merah.", category: "Display & LED" },
  { name: "LED 5mm Hijau (10 pcs)", price: 5000, stock: 200, image: "/ledhijau.jpg", description: "LED indikator standar 5mm warna hijau.", category: "Display & LED" },
  { name: "LED 5mm Kuning (10 pcs)", price: 5000, stock: 200, image: "/ledkuning.jpg", description: "LED indikator standar 5mm warna kuning.", category: "Display & LED" },
  { name: "LED 5mm Biru (10 pcs)", price: 6000, stock: 150, description: "LED indikator standar 5mm warna biru.", category: "Display & LED" },
  { name: "LED RGB 5mm Common Cathode", price: 2000, stock: 100, description: "LED RGB 4-pin, katoda bersama.", category: "Display & LED" },
  { name: "LED Strip WS2812B (1 meter)", price: 45000, stock: 30, description: "LED strip addressable, 60 LED/meter.", category: "Display & LED" },
  { name: "LCD 16x2 I2C", price: 35000, stock: 30, image: "/lcdi2c.jpg", description: "LCD karakter 16x2 dengan modul I2C, hemat pin.", category: "Display & LED" },
  { name: "LCD 20x4 I2C", price: 55000, stock: 20, description: "LCD karakter 20x4 dengan modul I2C.", category: "Display & LED" },
  { name: "OLED Display 0.96\" I2C", price: 40000, stock: 40, description: "Layar OLED monokrom 128x64, komunikasi I2C.", category: "Display & LED" },
  { name: "7-Segment Display Single Digit", price: 4000, stock: 60, description: "Display 7-segment 1 digit, common cathode.", category: "Display & LED" },
  { name: "Dot Matrix LED 8x8 MAX7219", price: 25000, stock: 35, description: "Modul LED matrix 8x8 dengan driver MAX7219.", category: "Display & LED" },
  { name: "TFT LCD 2.4\" Touchscreen", price: 95000, stock: 15, description: "Layar TFT warna 2.4 inch dengan touchscreen resistif.", category: "Display & LED" },
]

const powerAndBattery: SeedProduct[] = [
  { name: "Socket Baterai Lithium 2P", price: 8000, stock: 100, image: "/socketbaterailithium2P.jpg", description: "Holder baterai lithium 2 slot untuk proyek portable.", category: "Power & Baterai" },
  { name: "Baterai 18650 Li-ion 3000mAh", price: 35000, stock: 60, description: "Baterai lithium rechargeable 18650.", category: "Power & Baterai" },
  { name: "Modul Charger TP4056 (USB-C)", price: 6000, stock: 90, description: "Modul charger baterai lithium dengan protection.", category: "Power & Baterai" },
  { name: "Regulator Tegangan LM7805", price: 3000, stock: 100, description: "IC regulator tegangan 5V fixed output.", category: "Power & Baterai" },
  { name: "Regulator Tegangan AMS1117 3.3V", price: 3000, stock: 100, description: "Modul regulator LDO 3.3V.", category: "Power & Baterai" },
  { name: "Modul Step Down Buck Converter LM2596", price: 12000, stock: 60, description: "Konverter step-down tegangan, adjustable.", category: "Power & Baterai" },
  { name: "Modul Step Up Boost Converter", price: 13000, stock: 50, description: "Konverter step-up tegangan DC ke DC.", category: "Power & Baterai" },
  { name: "Power Bank Module 5V 1A (PCB)", price: 15000, stock: 40, description: "Modul PCB power bank sederhana, output 5V.", category: "Power & Baterai" },
  { name: "Panel Surya Mini 5V 1W", price: 25000, stock: 30, description: "Panel surya mini untuk proyek energi terbarukan.", category: "Power & Baterai" },
  { name: "Adaptor DC 12V 2A", price: 35000, stock: 40, description: "Adaptor power supply 12V untuk berbagai modul.", category: "Power & Baterai" },
  { name: "Battery Holder AA 4 Slot", price: 6000, stock: 80, description: "Holder baterai AA 4 slot dengan kabel.", category: "Power & Baterai" },
  { name: "Modul Solar Charger Controller", price: 45000, stock: 20, description: "Controller pengisian daya dari panel surya.", category: "Power & Baterai" },
]

const motorsAndModules: SeedProduct[] = [
  { name: "Motor Servo SG90", price: 25000, stock: 60, description: "Servo motor mini 9g, sudut 180°.", category: "Motor & Aktuator" },
  { name: "Motor Servo MG996R", price: 65000, stock: 30, description: "Servo motor torsi tinggi, metal gear.", category: "Motor & Aktuator" },
  { name: "Motor DC 3-6V dengan Gearbox", price: 15000, stock: 60, description: "Motor DC dengan gearbox untuk robot roda.", category: "Motor & Aktuator" },
  { name: "Motor Stepper 28BYJ-48 + Driver ULN2003", price: 30000, stock: 40, description: "Motor stepper dengan driver, presisi tinggi.", category: "Motor & Aktuator" },
  { name: "Motor Driver L298N", price: 18000, stock: 55, description: "Modul driver motor DC dual channel.", category: "Motor & Aktuator" },
  { name: "Motor Driver TB6612FNG", price: 22000, stock: 35, description: "Driver motor DC efisiensi tinggi, alternatif L298N.", category: "Motor & Aktuator" },
  { name: "Modul Relay 1 Channel", price: 12000, stock: 60, description: "Relay 5V untuk switching beban AC/DC.", category: "Motor & Aktuator" },
  { name: "Modul Relay 4 Channel", price: 30000, stock: 40, description: "Relay 4 channel untuk kontrol multi beban.", category: "Motor & Aktuator" },
  { name: "Modul Bluetooth HC-05", price: 35000, stock: 45, description: "Modul komunikasi Bluetooth serial.", category: "Komunikasi" },
  { name: "Modul Bluetooth HC-06", price: 32000, stock: 40, description: "Modul Bluetooth serial slave-only.", category: "Komunikasi" },
  { name: "Modul RF nRF24L01", price: 20000, stock: 50, description: "Modul komunikasi wireless 2.4GHz.", category: "Komunikasi" },
  { name: "Modul RFID RC522", price: 22000, stock: 45, description: "Modul pembaca RFID 13.56MHz + kartu & keyfob.", category: "Komunikasi" },
  { name: "Modul GPS Neo-6M", price: 65000, stock: 25, description: "Modul GPS untuk tracking lokasi.", category: "Komunikasi" },
  { name: "Modul LoRa SX1278 433MHz", price: 55000, stock: 20, description: "Modul komunikasi jarak jauh LoRa.", category: "Komunikasi" },
  { name: "Shift Register 74HC595", price: 3000, stock: 90, description: "IC shift register untuk ekspansi output digital.", category: "IC & Modul Logika" },
  { name: "ADC Eksternal ADS1115", price: 25000, stock: 35, description: "Modul ADC 16-bit 4 channel via I2C.", category: "IC & Modul Logika" },
  { name: "EEPROM 24C32", price: 8000, stock: 50, description: "IC memori EEPROM untuk penyimpanan data eksternal.", category: "IC & Modul Logika" },
  { name: "IC Op-Amp LM358", price: 3000, stock: 80, description: "IC operational amplifier dual channel.", category: "IC & Modul Logika" },
  { name: "IC Timer NE555", price: 3000, stock: 90, description: "IC timer serbaguna untuk rangkaian osilator/timer.", category: "IC & Modul Logika" },
  { name: "Modul Level Shifter Logic 3.3V-5V", price: 6000, stock: 60, description: "Modul konversi level tegangan logic bidirectional.", category: "IC & Modul Logika" },
]

const toolsAndAccessories: SeedProduct[] = [
  { name: "Breadboard 830 titik", price: 25000, stock: 45, description: "Breadboard solderless untuk prototyping.", category: "Tools & Aksesoris" },
  { name: "Breadboard 400 titik", price: 15000, stock: 60, description: "Breadboard ukuran kecil untuk proyek ringkas.", category: "Tools & Aksesoris" },
  { name: "Kabel Jumper Male-Male (40 pcs)", price: 10000, stock: 100, description: "Kabel jumper untuk breadboard, isi 40 pcs.", category: "Tools & Aksesoris" },
  { name: "Kabel Jumper Male-Female (40 pcs)", price: 10000, stock: 100, description: "Kabel jumper male-female, isi 40 pcs.", category: "Tools & Aksesoris" },
  { name: "Kabel Jumper Female-Female (40 pcs)", price: 10000, stock: 100, description: "Kabel jumper female-female, isi 40 pcs.", category: "Tools & Aksesoris" },
  { name: "Header Pin Male 40 pin (strip)", price: 3000, stock: 100, description: "Header pin male single row, bisa dipotong sesuai kebutuhan.", category: "Tools & Aksesoris" },
  { name: "Header Pin Female 40 pin (strip)", price: 4000, stock: 100, description: "Header pin female single row.", category: "Tools & Aksesoris" },
  { name: "Solder Iron 40W", price: 45000, stock: 30, description: "Solder listrik 40W untuk perakitan PCB.", category: "Tools & Aksesoris" },
  { name: "Timah Solder 0.8mm (isi 50g)", price: 20000, stock: 50, description: "Timah solder kualitas baik, diameter 0.8mm.", category: "Tools & Aksesoris" },
  { name: "Multimeter Digital", price: 55000, stock: 25, description: "Multimeter digital untuk pengukuran tegangan/arus/resistansi.", category: "Tools & Aksesoris" },
  { name: "Tang Potong Kabel Mini", price: 25000, stock: 40, description: "Tang potong presisi untuk kabel & komponen kecil.", category: "Tools & Aksesoris" },
  { name: "Wire Stripper", price: 30000, stock: 30, description: "Alat pengupas kabel otomatis.", category: "Tools & Aksesoris" },
  { name: "Heat Shrink Tube Set", price: 15000, stock: 60, description: "Set selongsong bakar berbagai ukuran & warna.", category: "Tools & Aksesoris" },
  { name: "PCB Bolong (Perfboard) 5x7cm", price: 5000, stock: 90, description: "PCB polos berlubang untuk prototyping.", category: "Tools & Aksesoris" },
  { name: "PCB Bolong (Perfboard) 10x15cm", price: 12000, stock: 60, description: "PCB polos berlubang ukuran besar.", category: "Tools & Aksesoris" },
  { name: "Flux Pasta Solder", price: 12000, stock: 50, description: "Pasta flux untuk mempermudah proses soldering.", category: "Tools & Aksesoris" },
  { name: "Project Box / Enclosure Plastik", price: 20000, stock: 40, description: "Kotak plastik untuk membungkus rangkaian jadi.", category: "Tools & Aksesoris" },
  { name: "USB Kabel Data Type-C", price: 15000, stock: 70, description: "Kabel USB Type-C untuk power & data.", category: "Tools & Aksesoris" },
  { name: "USB Kabel Data Micro-USB", price: 12000, stock: 70, description: "Kabel USB Micro untuk board lama.", category: "Tools & Aksesoris" },
  { name: "Konektor JST-XH 2 Pin (10 set)", price: 8000, stock: 60, description: "Konektor JST untuk sambungan baterai/modul, isi 10 set.", category: "Tools & Aksesoris" },
  { name: "Konektor DC Jack 5.5x2.1mm", price: 4000, stock: 80, description: "Konektor DC jack untuk adaptor power supply.", category: "Tools & Aksesoris" },
  { name: "Terminal Block Screw 2 Pin (10 pcs)", price: 6000, stock: 70, description: "Terminal block untuk sambungan kabel tanpa solder, isi 10 pcs.", category: "Tools & Aksesoris" },
  { name: "Pin Header Female Long 40 pin", price: 5000, stock: 70, image: "https://raw.githubusercontent.com/ZackCode46/Gambar_barang/main/Asset/PinHeaderFemale40P.jpg", description: "Header female kaki panjang untuk stacking shield.", category: "Tools & Aksesoris" },
  { name: "IC Socket 8 Pin (10 pcs)", price: 6000, stock: 70, image: "https://raw.githubusercontent.com/ZackCode46/Gambar_barang/main/Asset/SocketIc8Pin.jpg", description: "Socket IC DIP-8 untuk mempermudah penggantian IC, isi 10 pcs.", category: "Tools & Aksesoris" },
  { name: "IC Socket 28 Pin (5 pcs)", price: 8000, stock: 50, image: "https://raw.githubusercontent.com/ZackCode46/Gambar_barang/main/Asset/SocketIc28Pin.jpg", description: "Socket IC DIP-28 untuk mikrokontroller AVR, isi 5 pcs.", category: "Tools & Aksesoris" },
  { name: "Double Tape Foam (untuk modul)", price: 5000, stock: 90, image: "https://raw.githubusercontent.com/ZackCode46/Gambar_barang/main/Asset/Doubletap.jpg", description: "Double tape busa untuk menempel modul elektronik.", category: "Tools & Aksesoris" },
  { name: "Cable Ties / Kabel Ties (100 pcs)", price: 8000, stock: 80, image: "https://raw.githubusercontent.com/ZackCode46/Gambar_barang/main/Asset/Kabelties.jpg", description: "Kabel ties untuk merapikan pengkabelan, isi 100 pcs.", category: "Tools & Aksesoris" },
  { name: "Obeng Set Presisi Elektronik", price: 35000, stock: 30, image: "https://raw.githubusercontent.com/ZackCode46/Gambar_barang/main/Asset/ObengPresisi.jpg", description: "Set obeng presisi untuk bongkar-pasang perangkat elektronik.", category: "Tools & Aksesoris" },
  { name: "Lup / Kaca Pembesar dengan LED", price: 30000, stock: 25, image: "https://raw.githubusercontent.com/ZackCode46/Gambar_barang/main/Asset/KacaPembesar.jpg", description: "Kaca pembesar dengan lampu LED untuk inspeksi PCB.", category: "Tools & Aksesoris" },
  { name: "Third Hand Soldering Tool", price: 40000, stock: 20, image: "https://raw.githubusercontent.com/ZackCode46/Gambar_barang/main/Asset/ThridHandSoldering.jpg", description: "Alat bantu penjepit untuk soldering presisi.", category: "Tools & Aksesoris" },
  { name: "Desoldering Pump / Penyedot Timah", price: 15000, stock: 40, image: "https://raw.githubusercontent.com/ZackCode46/Gambar_barang/main/Asset/DesolderinPump.jpg", description: "Pompa penyedot timah untuk mencabut komponen.", category: "Tools & Aksesoris" },
  { name: "Alcohol Isopropil 99% (100ml)", price: 20000, stock: 45, image: "https://raw.githubusercontent.com/ZackCode46/Gambar_barang/main/Asset/AlkoholIsoprofil.jpg", description: "Cairan pembersih PCB dari sisa flux.", category: "Tools & Aksesoris" },
  { name: "Case Akrilik untuk Raspberry Pi", price: 35000, stock: 25, image: "https://raw.githubusercontent.com/ZackCode46/Gambar_barang/main/Asset/CaseAkrilik.jpg", description: "Case pelindung akrilik untuk Raspberry Pi 4.", category: "Tools & Aksesoris" },
  { name: "Heatsink untuk Raspberry Pi/ESP32 (3 pcs)", price: 8000, stock: 60, image: "https://raw.githubusercontent.com/ZackCode46/Gambar_barang/main/Asset/HeatsinkRapsberry.jpg", description: "Heatsink aluminium mini untuk pendinginan chip, isi 3 pcs.", category: "Tools & Aksesoris" },
  { name: "Kabel Pelangi (Rainbow Cable) 40 pin", price: 12000, stock: 50, image: "https://raw.githubusercontent.com/ZackCode46/Gambar_barang/main/Asset/KabelPelangi-40P.jpg", description: "Kabel pita pelangi untuk sambungan multi-pin.", category: "Tools & Aksesoris" },
]

export const CATEGORY_ICONS: Record<string, string> = {
  "Mikrokontroller": "/categories/mikrokontroller.svg",
  "Sensor": "/categories/sensor.svg",
  "Komponen Pasif": "/categories/komponen-pasif.svg",
  "Display & LED": "/categories/display-led.svg",
  "Power & Baterai": "/categories/power-baterai.svg",
  "Motor & Aktuator": "/categories/motor-aktuator.svg",
  "Komunikasi": "/categories/komunikasi.svg",
  "IC & Modul Logika": "/categories/ic-modul-logika.svg",
  "Tools & Aksesoris": "/categories/tools-aksesoris.svg",
}

export const ALL_PRODUCTS: SeedProduct[] = [
  ...boards,
  ...sensors,
  ...passiveComponents,
  ...displaysAndLeds,
  ...powerAndBattery,
  ...motorsAndModules,
  ...toolsAndAccessories,
]
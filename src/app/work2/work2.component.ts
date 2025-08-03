import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import * as XLSX from 'xlsx';
import * as FileSaver from 'file-saver';

  // interface is 
  interface VatResponse {
    vatAmount: number;
    vatReturn: number;
    saleReturn: number;
    vatFee: number;
  }

@Component({
  selector: 'app-work2',
  templateUrl: './work2.component.html',
  styleUrls: ['./work2.component.scss']
})

export class Work2Component implements OnInit {
  
  maxDate: Date;

  DateMade: Date | null = null; // same purpose as selectedDate but is used in the first container to prevent unintentional bugs
  bookno:string = ''; // เล่มที่
  docno:string = ''; // เลขที่
  selectedDate: Date | null = null; // วันที่จัดทำ ภ.พ.10
  purchaseamount:number | null = null; // ยอดซื้เอ
  personalid:string = ''; // เลขประจำตัวผู้เสียภาษีอากร
  branchno:number | null = null; // สาขาที่
  companyname:string = ''; // ชื่อสถานประกอบการ


  vat: number = 0.00; //default vat
  vrtrate:number = 0.00; // ภาษีที่ได้รับคืน(กรมสรรพากร)
  vrtrateag:number = 0.00; // ภาษีที่ได้รับคืนจากตัวแทน
  fare : number = 0.00; //ค่าธรรมเนียมในการคืน

  item_ID : number | null= null;

  tableData: any[] = [];
  Vatobj?: VatResponse;
  addData(){
   if (!this.bookno || !this.docno || !this.selectedDate || !this.purchaseamount ||
      !this.personalid || !this.branchno || !this.companyname) {
    alert('กรุณากรอกข้อมูลให้ถูกต้องครบทุกช่อง\nPlease fill in all the required fields correctly.');
    return;
   }
    // Vat 7%
    const vatAmount = this.purchaseamount * 0.07;
    this.vat = parseFloat(vatAmount.toFixed(2));

    const newRow ={
      bookno: this.bookno,
      docno : this.docno,
      selectedDate: this.selectedDate,
      companyname: this.companyname,
      purchaseamount: this.purchaseamount,
      personalid: this.personalid,
      branchno: this.branchno,
      vat: this.vat,
      vrtrate: this.vrtrate,
      vrtrateag: this.vrtrateag,
      fare : this.fare,
      itemId: this.selectedItemId,
      itemDisplayString: this.getItemDisplayById(this.selectedItemId)
    }
    this.tableData.push(newRow)
        // Clear form inputs after adding
        this.bookno = '';
        this.docno = '';
        this.selectedDate = null;
        this.purchaseamount = null;
        this.personalid = '';
        this.branchno = null;
        this.companyname = '';
        this.selectedItemId = null;
        
        // Optionally clear calculated/other fields if needed
        this.vat = 0;
        this.vrtrate = 0;
        this.vrtrateag = 0;
        this.fare = 0;
  }
  // clear form method for several calls from other functions
  clearForm() {
  this.bookno = '';
  this.docno = '';
  this.selectedDate = null;
  this.purchaseamount = null;
  this.personalid = '';
  this.branchno = null;
  this.companyname = '';
  this.vat = 0;
  this.vrtrate = 0;
  this.vrtrateag = 0;
  this.fare = 0;
  }
  
  clearTable(){
    if (confirm('คุณแน่ใจหรือไม่ว่าต้องการล้างข้อมูลทั้งหมดออกจากตาราง')){
      this.tableData = []
      this.vrtid = '';
      this.DateMade = null;
    }
  this.updateBarChartData();
  }

  saveEdit() {
  if (
    !this.bookno || !this.docno || !this.selectedDate || !this.purchaseamount ||
    !this.personalid || !this.branchno || !this.companyname
  ) {
    alert('กรุณากรอกข้อมูลให้ครบถ้วน');
    return;
  }

  const vatAmount = this.purchaseamount * 0.07;
  this.vat = parseFloat(vatAmount.toFixed(2));

  const updatedRow = {
    bookno: this.bookno,
    docno: this.docno,
    selectedDate: this.selectedDate,
    companyname: this.companyname,
    purchaseamount: this.purchaseamount,
    personalid: this.personalid,
    branchno: this.branchno,
    vat: this.vat,
    vrtrate: this.vrtrate,
    vrtrateag: this.vrtrateag,
    fare: this.fare
  };

  if (this.editIndex !== null) {
    this.tableData[this.editIndex] = updatedRow;
  }

  // Reset editing mode and form
  this.isEditing = false;
  this.editIndex = null;
  this.clearForm();
  this.updateBarChartData();
}


callApiData() {
  if (this.purchaseamount === null || this.purchaseamount === undefined) {
    this.item_ID = null;
    return;
  }

  const amount = Number(this.purchaseamount);

  // Check if amount is a valid positive number
  if (!amount || isNaN(amount) || amount <= 0) {
    this.vat = 0;
    this.vrtrate = 0;
    this.vrtrateag = 0;
    this.fare = 0;
    this.item_ID = null;
    return;
  }

  
  const selectedItem = this.items.find(item => item.price === amount);
  if (selectedItem) {
    this.item_ID = selectedItem.ITEM_ID;
  } else {
    this.item_ID = null;
  }

 
  this.http.get<VatResponse>(`http://localhost:8778/rdbVrtRate/cal-vat?amount=${amount}`)
    .subscribe({
      next: (result: VatResponse) => {
        this.vat = result.vatAmount;
        this.vrtrate = result.vatReturn;
        this.vrtrateag = result.saleReturn;
        this.fare = result.vatFee;
      },
      error: (error) => {
        console.error('Error fetching VAT data:', error);
        this.vat = 0;
        this.vrtrate = 0;
        this.vrtrateag = 0;
        this.fare = 0;
      }
    });
}


//  callApiSave(dataArray: any[]) {
//   const mappedData = dataArray.map(data => ({
//     bookno: data.bookno,
//     docno: data.docno,
//     selecteddate: data.selectedDate,
//     purchaseamount: data.purchaseamount,
//     personalid: data.personalid,
//     branchno: data.branchno,
//     companyname: data.companyname,
//     vat: data.vat,
//     vrtrate: data.vrtrate,
//     vrtrateag: data.vrtrateag,
//     create_date: new Date(),
//     create_by: 'Dumb Pleang',
//     update_date: new Date(),
//     update_by: 'Dumb Zeng',
//   }));

//   console.log('Sending all data at once:', mappedData);

//   this.http.post('http://localhost:8778/ton-vrtdt-controller/save-data', mappedData)
//     .subscribe({
//       next: res => {
//         console.log('Saved:', res);
//       },
//       error: err => {
//         console.error('Error Response:', err);
//         alert('Save failed.');
//       }
//     });
//   }

  callApiSaveFull(dataArray: any[]) {
  const now = new Date();

  const mappedDetails = dataArray.map(data => {
    // หา ITEM_ID จากราคาที่ตรงกัน
    

    return {
      bookno: data.bookno,
      docno: data.docno,
      selecteddate: data.selectedDate,
      purchaseamount: data.purchaseamount,
      personalid: data.personalid,
      branchno: data.branchno,
      companyname: data.companyname,
      vat: data.vat,
      vrtrate: data.vrtrate,
      vrtrateag: data.vrtrateag,
      fare: data.fare,
      itemid: data.itemId,
      itemDisplayString: data.itemDisplayString,
      create_date: data.create_date || now,
      create_by: data.create_by || 'System',
      update_date: now,
      update_by: 'Ton',
    };
  });

  const fullData = {
    vrtid: this.vrtid,
    createBy: 'Ton',
    createDate: now,
    selectedDate: now,
    detail: mappedDetails
  };

  this.http.post('http://localhost:8778/ton-vrtdt-controller/save', fullData, { responseType: 'arraybuffer' })
    .subscribe({
      next: res => {
        console.log('Saved:', res);
        console.log(fullData)
        alert('บันทึกข้อมูลสำเร็จ');
      },
      error: err => {
        console.error('Error:', err);
        alert('บันทึกไม่สำเร็จ');
      }
    });
}

  vrtid: string = '';
  callApigetDetailsByUID() {
  this.http.get<any[]>(`http://localhost:8778/ton-vrtdt-controller/details?vrtid=${this.vrtid}`)
    .subscribe({
      next: (res) => {
        console.log('Data from USER:', res);
        this.tableData = res.map(row => ({
          ...row,
          selectedDate: new Date(row.selecteddate),
          itemDisplayString: this.getItemDisplayById(row.itemid),
          vat: row.vat ?? 0
        }));
        this.updateBarChartData();
      },
      error: (err) => {
        console.error('Error getting details:', err);
        alert('ดึงข้อมูลไม่สำเร็จ (Failed to fetch details)');
      }
    });
}
vrtidList: string[] = [];
showModal: boolean = false;
modalData: string[] = []; 
callApiGetVrtidByDate(date: Date) {
  const isoDate = date.toISOString().substring(0, 10);

  this.http.get<string[]>(`http://localhost:8778/ton-vrtdt-controller/vrtid-by-date`, {
    params: { createDate: isoDate }
  }).subscribe({
    next: (res) => {
      console.log('Vrtid list from date:', res);
      this.modalData = res;
      this.showModal = true;
    },
    error: (err) => {
      console.error('Error fetching vrtid by date:', err);
      alert('ไม่สามารถดึงข้อมูล vrtid ตามวันที่ได้');
    }
  });
}

callSearch() {
  if (this.vrtid && this.vrtid.trim() !== '') {
    this.callApigetDetailsByUID();
  } else if (this.DateMade) {
    this.callApiGetVrtidByDate(this.DateMade);
  } else {
    alert('กรุณากรอกเลขที่ใบสรุป หรือ วันที่ เพื่อค้นหา');
  }
}
closeModal() {
  this.showModal = false;
}

selectVrtid(id: string) {
  this.vrtid = id;        
  this.showModal = false;
  this.callApigetDetailsByUID(); 
}
  isEditing = false;
  editIndex:number | null = null;
  editRow(row:any,index:number){
    this.isEditing = true;
    this.editIndex = index;

    this.bookno = row.bookno;
    this.docno = row.docno;
    this.selectedDate = new Date(row.selectedDate);
    this.purchaseamount = row.purchaseamount;
    this.personalid = row.personalid;
    this.branchno = row.branchno;
    this.companyname = row.companyname;
    this.selectedItemId = row.itemId;
    this.callApiData()
  }
  cancelEdit() {
  this.isEditing = false;
  this.editIndex = null;
  this.clearForm();
}
  
  saveAllData() {
  const isUpdatingExisting = !!this.vrtid; 

  if (this.tableData.length === 0 && !isUpdatingExisting) {
    alert("ไม่มีข้อมูลให้บันทึกลงฐานข้อมูล"); 
    return;
  }

  
  this.callApiSaveFull(this.tableData);

  this.tableData = [];
  alert("Saved!!!");
}
  deleteRow(index:any){
  this.tableData.splice(index, 1);
  this.updateBarChartData();
  }
  callApiReportByVrtid(vrtid: string) {
    const params = new HttpParams().set('vrtid', vrtid);
    return this.http.get('http://localhost:8778/ton-vrtdt-controller/report', {
      params,
      responseType: 'text' 
    });
  }
   printReport() {
  if (!this.vrtid || this.vrtid.trim() === '') {
    alert('กรุณากรอกเลขที่ใบสรุปก่อนพิมพ์');
    return;
  }

  const url = 'http://localhost:8778/ton-vrtdt-controller/report';
  const params = { vrtid: this.vrtid };

  this.http.get(url, { params, responseType: 'text' }).subscribe(
    base64 => {
      const byteCharacters = atob(base64);
      const byteArray = new Uint8Array(
        Array.from(byteCharacters).map(char => char.charCodeAt(0))
      );
      const blob = new Blob([byteArray], { type: 'application/pdf' });

      const blobUrl = window.URL.createObjectURL(blob);

      
      window.open(blobUrl, '_blank');
    },
    error => {
      alert('เกิดข้อผิดพลาดในการพิมพ์ใบสรุป: ' + error.message);
    }
  );
}
formatPersonalId() {
  if (!this.personalid) return;

  
  let digits = this.personalid.replace(/\D/g, '');

  digits = digits.substring(0, 13);

  // Format as x-xxxx-xxxxx-xx-x
  let formatted = '';
  const parts = [
    digits.substring(0, 1),    
    digits.substring(1, 5),   
    digits.substring(5, 10),   
    digits.substring(10, 12),  
    digits.substring(12, 13),  
  ];

  if (parts[0]) formatted += parts[0];
  if (parts[1]) formatted += '-' + parts[1];
  if (parts[2]) formatted += '-' + parts[2];
  if (parts[3]) formatted += '-' + parts[3];
  if (parts[4]) formatted += '-' + parts[4];

  this.personalid = formatted;
}
items: { ITEM_ID: number; name: string; price: number; quantity: number; unit_price: number }[] = [];
purchaseAmounts: number[] = [];
selectedItemId: number | null = null; 
// it calls price,name,quantity,unit_price and ITEM_ID
CallapiPriceandName(): void {
  this.http.get<any[]>('http://localhost:8778/name-price').subscribe(
    (data) => {
      this.items = data.map(itemArr => ({
        ITEM_ID: itemArr[0],
        name: itemArr[1],
        price: itemArr[2],
        quantity: itemArr[3],    
        unit_price: itemArr[4]
      }));
      console.log('Loaded items:', this.items);
    },
    (error) => {
      console.error('Error fetching data:', error);
    }
  );
}

onSelectChange(selectedPrice: number | string) {
  const priceNum = Number(selectedPrice); //converts to Number in case it is a string
  const item = this.items.find(i => Number(i.price) === priceNum); // find item that matches the price 
  this.selectedItemId = item ? item.ITEM_ID : null; // if found item then save ITEM_ID
  this.callApiData(); // คำณวน vat
}

getItemName(purchaseamount: number): string {
  const item = this.items.find(i => i.price === purchaseamount);
  return item ? item.name : '-';
}

getItemDisplayById(itemId: number | null): string {
  if (itemId == null) {
    console.warn('getItemDisplayById: itemId is null or undefined');
    return '-';
  }
  const item = this.items.find(i => i.ITEM_ID == itemId); 
  if (!item) {
    console.warn(`getItemDisplayById: No item found for itemId=${itemId}`, this.items);
    return '-';
  }
  return `${item.name} (${item.quantity} x ${item.unit_price})`; // from itemId
}

exportToExcel(): void {
  const exportData = this.tableData.map((row, index) => {
    const itemName = this.getItemDisplayById(row.ITEM_ID || row.itemId); 

    return {
      'ลำดับ': index + 1,
      'เลขที่หนังสือ': row.bookno,
      'เลขที่เอกสาร': row.docno,
      'วันที่': row.selectedDate ? new Date(row.selectedDate).toLocaleDateString() : '',
      'รายการสินค้า': itemName || '-', 
      'จำนวนเงิน': row.purchaseamount,
      'รหัสผู้ขาย': row.personalid,
      'ชื่อบริษัท': row.companyname,
      'ภาษีมูลค่าเพิ่ม': row.Vat,
      'อัตราภาษี': row.vrtrate,
      'ค่าโดยสาร': row.fare
    };
  });

  const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(exportData);
  const workbook: XLSX.WorkBook = {
    Sheets: { 'รายการซื้อ': worksheet },
    SheetNames: ['รายการซื้อ']
  };
  const excelBuffer: any = XLSX.write(workbook, {
    bookType: 'xlsx',
    type: 'array'
  });
  const blob: Blob = new Blob([excelBuffer], {
    type: 'application/octet-stream'
  });
  FileSaver.saveAs(blob, 'Vat-Details.xlsx');
}
barChartOptions = {
  title: { text: 'ยอดขายสินค้า', left: 'center' },
  tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
  legend: { data: ['ราคา'], left: 'left' },
  xAxis: {
    type: 'category',
    data: [] as string[]  
  },
  yAxis: {
    type: 'value',
    name: 'ราคา (บาท)'
  },
  series: [
    {
      name: 'ราคา',
      type: 'bar',
      data: [] as number[]
    }
  ]
};
updateBarChartData() {
  const aggregationMap = new Map<string, number>();

  for (const row of this.tableData) {
    if (!row.ITEM_ID) {
      console.warn('Skipping row with missing itemId:', row);
      continue;
    }
    const itemName = this.getItemDisplayById(row.ITEM_ID);
    if (!itemName || itemName === '-') continue;

    const currentValue = aggregationMap.get(itemName) || 0;
    aggregationMap.set(itemName, currentValue + (row.purchaseamount || 0));
  }

  const categories = Array.from(aggregationMap.keys());
  const values = Array.from(aggregationMap.values()).map(val => parseFloat(val.toFixed(2)));

  this.barChartOptions = {
    ...this.barChartOptions,
    xAxis: {
      ...this.barChartOptions.xAxis,
      data: categories,
    },
    series: [
      {
        ...this.barChartOptions.series[0],
        data: values,
      }
    ]
  };
}

  constructor(private http: HttpClient) {
    this.maxDate = new Date();
   }
  
  ngOnInit(): void {
    this.CallapiPriceandName();
    
  }

}

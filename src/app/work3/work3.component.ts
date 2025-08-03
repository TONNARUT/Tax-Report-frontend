import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';


@Component({
  selector: 'app-work3',
  templateUrl: './work3.component.html',
  styleUrls: ['./work3.component.scss']
})
export class Work3Component implements OnInit {
  
  
  constructor(private http: HttpClient) { }

  ngOnInit(): void {
    this.loadAllItems();
  }

  loadAllItems(): void {
    this.http.get<any[]>('http://localhost:8778/get-data').subscribe(
      (data) => {
        this.tableData = data.map(item => ({
          items_NAME: item.items_NAME,
          quantity: item.quantity,
          unit_PRICE: item.unit_PRICE,
          items_BF_AMT: item.items_BF_AMT,
          items_VAT: item.items_VAT,
          items_AFT_AMT: item.items_AFT_AMT,
          create_BY: item.create_BY,
          create_DATE: item.create_DATE,
          update_BY: item.update_BY,
          update_DATE: item.update_DATE,
          item_ID: item.item_ID
        }));
      },
      (error) => {
        this.tableData = [];
      }
    );
  }
  // Add tableData property with example data
  editRow(item: any, index: number): void {
    console.log('Edit row:', item, index);
    // Add your edit logic here
  }

  deleteRow(index: number): void {
    this.tableData.splice(index, 1);
  }

  saveAllData(): void {
    console.log('Save all data:', this.tableData);
    // Add your save logic here
  }

  printReport(): void {
    console.log('Print report');
    // Add your print logic here
  }
  clearTable(): void {
    this.tableData = [];
  }
  isModalVisible = false;


tableData: any[] = [];

newItem = {
  quantity: 0,
  items_VAT: 0,
  unit_PRICE: 0,
  create_BY: 'Ton',
  create_DATE: new Date().toISOString(),
  update_DATE: new Date().toISOString(),
  update_BY: 'TONY',
  items_NAME: '',
  items_AFT_AMT: 0,
  items_BF_AMT: 0,
  item_ID: null
};

calculateBeforeTax(): number {
  const q = this.newItem.quantity || 0;
  const p = this.newItem.unit_PRICE || 0;
  return q * p;
}

calculateVat(): number {
  return this.calculateBeforeTax() * 0.07;
}

calculateAfterTax(): number {
  return this.calculateBeforeTax() + this.calculateVat();
}


saveItem(): void {
  this.newItem.create_BY = this.newItem.create_BY || 'Ton';
  this.newItem.update_BY = this.newItem.update_BY || 'TONY';
  this.newItem.create_DATE = new Date().toISOString();
  this.newItem.update_DATE = new Date().toISOString();

  // Auto calculate amounts
  this.newItem.items_BF_AMT = this.newItem.quantity * this.newItem.unit_PRICE;
  this.newItem.items_VAT = this.newItem.items_BF_AMT * 0.07;
  this.newItem.items_AFT_AMT = this.newItem.items_BF_AMT + this.newItem.items_VAT;

  // Add a copy to the table
  this.tableData.push({ ...this.newItem });

  this.http.post('http://localhost:8778/save', this.newItem).subscribe({
    next: res => {
      this.loadAllItems();
      this.newItem = {
        quantity: 0,
        items_VAT: 0,
        unit_PRICE: 0,
        create_BY: 'Ton',
        create_DATE: new Date().toISOString(),
        update_DATE: new Date().toISOString(),
        update_BY: 'TONY',
        items_NAME: '',
        items_AFT_AMT: 0,
        items_BF_AMT: 0,
        item_ID: null
      };
      ($('#addItemModal') as any).modal('hide');
    },
    error: err => {
      alert('Save failed!');
      console.log(this.newItem);
    }
  });
}


handleOk(): void {
  this.tableData.push({ ...this.newItem });
  this.isModalVisible = false;
}

handleCancel(): void {
  this.isModalVisible = false;
}
callApiSave(): void {
  const mappedData = this.tableData.map(data => ({
    item_ID: data.item_ID,
    quantity: data.quantity,
    items_NAME: data.items_NAME,
    items_BF_AMT: data.items_BF_AMT,
    items_VAT: data.items_VAT,
    items_AFT_AMT: data.items_AFT_AMT,
    unit_PRICE: data.unit_PRICE,
    create_BY: data.create_BY || 'Ton',
    create_DATE: data.create_DATE || new Date().toISOString(),
    update_BY: data.update_BY || 'TONY',
    update_DATE: data.update_DATE || new Date().toISOString()
  }));

  mappedData.forEach(item => {
    this.http.post('http://localhost:8778/save', item).subscribe({
      next: res => {
        console.log('Item saved successfully:', res);
      },
      error: err => {
        console.error('Error saving item:', err);
        alert('Save failed for some items!');
      }
    });
  });
}
callApiDelete(id: number): void {
  if (typeof id !== 'number' || isNaN(id) || id <= 0) {
    alert('Invalid item ID');
    return;
  }

  // Step 1: Get the list of used ITEM_IDs in vrtdt
  this.http.get<number[]>('http://localhost:8778/ton-vrtdt-controller/item-ids').subscribe({
    next: (usedItemIds) => {
      const isUsed = usedItemIds.includes(id);

      // Step 2: If ITEM_ID is used, show warning
      const confirmDelete = isUsed
        ? confirm('คุณแน่ใจว่าจะลบรายการนี้หรือไม่,รายการนี้ได้ถูกบันทึกไว้แล้ว')
        : confirm('คุณแน่ใจว่าต้องการลบรายการนี้หรือไม่?');

      if (!confirmDelete) return;

      // Step 3: If used, delete from vrtdt table first
      const vrtdtDelete$ = isUsed
        ? this.http.delete(`http://localhost:8778/ton-vrtdt-controller/deleteByItemId/${id}`, { observe: 'response', responseType: 'text' })
        : null;

      const refItemDelete$ = this.http.delete(
        `http://localhost:8778/delete/${id}`,
        { observe: 'response', responseType: 'text' }
      );

      // Combine both delete calls if needed
      const deletionTasks = [refItemDelete$];
      if (vrtdtDelete$) {
        deletionTasks.unshift(vrtdtDelete$);
      }

      // Step 4: Execute deletions
      Promise.all(deletionTasks.map(req => req!.toPromise()))
        .then(() => {
          console.log('ลบสำเร็จ ID:', id);
          this.tableData = this.tableData.filter(item => item.item_ID !== id);
        })
        .catch(err => {
          console.error('ลบไม่สำเร็จ:', err);
          alert('เกิดข้อผิดพลาดในการลบ');
        });
    },
    error: err => {
      console.error('ไม่สามารถตรวจสอบ ITEM_ID ได้', err);
      alert('ไม่สามารถโหลดข้อมูล ITEM_ID ที่ใช้งานอยู่');
    }
  });
}


callApiDeleteVrtdt(){

}
}

import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-table',
  templateUrl: './table.component.html',
  styleUrls: ['./table.component.scss']
})
export class TableComponent implements OnInit {
  constructor (private http: HttpClient) { }
  daylist = [
            {day: 'จันทร์', col: 'เหลือง'},
            {day: 'อังคาร', col: 'ชมพู'},
            {day: 'พุธ', col: 'เขียว'},
            {day: 'พฤหัส', col: 'ส้ม'},
            {day: 'ศุกร์', col: 'ฟ้า'},
            {day: 'เสาร์', col: 'ม่วง'},
            {day: 'อาทิตย์', col: 'แดง'},
          ]
  listofData:any[] = [];
  ngOnInit(): void {
    this.callApi();
  }
  callApi(){
    this.http.get<any>(
      'https://jsonplaceholder.typicode.com/posts',{}
    ).toPromise().then((response) =>
      {
      console.log(response);
      this.listofData = response;
    });
  }

}

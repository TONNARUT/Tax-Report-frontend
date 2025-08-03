import { Component, OnInit, ViewChild } from '@angular/core';

@Component({
  selector: 'app-work',
  templateUrl: './work.component.html',
  styleUrls: ['./work.component.scss']
})
export class WorkComponent implements OnInit {

  constructor() { }
  @ViewChild('Zengmodal') Zengmodal:any;
  property:any ={
    "title": "Hello Work",
    "subtitle": "i hate work",

  }



  firstname :any = '';
  lastname :any = '';
  
  num : number[] = [1,2,3,4,5,6,7,8,9,10];
  date: any;
  ngOnInit(): void {
  }
  onClickSubmit(name:string){
    alert('Are you sure to submit your information')
  }
  onClickButton(){
    alert(this.firstname+' '+this.lastname)
  }
  onClickDate(){
    alert(this.date)
  }
  openModal() {
    this.Zengmodal.show();
  }
  closeModal(){
    this.Zengmodal.hide();
  }
}

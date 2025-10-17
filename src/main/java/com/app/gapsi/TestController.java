package com.app.gapsi;


import org.springframework.web.bind.annotation.*;


@RestController
public class TestController {

    @GetMapping("hello")
    public String hell(@RequestParam(value = "name", required = false, defaultValue = "World") String name){
        System.out.println("name es : " + name);
        return "Hello " + name;
    }


}

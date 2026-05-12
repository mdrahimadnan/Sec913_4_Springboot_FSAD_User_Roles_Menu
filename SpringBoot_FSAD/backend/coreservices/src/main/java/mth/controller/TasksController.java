package mth.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import mth.models.Tasks;
import mth.services.TasksService;

@RestController
@RequestMapping("/taskservice")
@CrossOrigin("*")
public class TasksController {

    @Autowired
    TasksService TS;


    @PostMapping("/save")
    public Object saveTask(@RequestBody Tasks task) {
        return TS.saveTask(task);
    }


    @GetMapping("/tasks")
    public Object getAllTasks() {
        return TS.getAllTasks();
    }


    @DeleteMapping("/delete")
    public Object deleteTask(@RequestParam Long id) {
        return TS.deleteTask(id);
    }

}
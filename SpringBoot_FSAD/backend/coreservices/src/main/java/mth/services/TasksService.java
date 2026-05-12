package mth.services;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import mth.models.Tasks;
import mth.repository.TasksRepository;

@Service
public class TasksService {

    @Autowired
    TasksRepository TR;

    public Object saveTask(Tasks task) {
        Map<String, Object> res = new HashMap<>();
        try {
            TR.save(task);
            res.put("code", 200);
            res.put("message", "Task saved successfully.");
        } catch (Exception e) {
            res.put("code", 500);
            res.put("message", e.getMessage());
        }
        return res;
    }

    public Object getAllTasks() {
        Map<String, Object> res = new HashMap<>();
        try {
            List<Tasks> list = TR.findAll();
            res.put("code", 200);
            res.put("tasks", list);
        } catch (Exception e) {
            res.put("code", 500);
            res.put("message", e.getMessage());
        }
        return res;
    }

    public Object deleteTask(Long id) {
        Map<String, Object> res = new HashMap<>();
        try {
            TR.deleteById(id);
            res.put("code", 200);
            res.put("message", "Task deleted successfully.");
        } catch (Exception e) {
            res.put("code", 500);
            res.put("message", e.getMessage());
        }
        return res;
    }
}
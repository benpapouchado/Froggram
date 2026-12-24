package backend.comment;

import java.util.*;
import backend.photo.*;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class CommentService {

    @Autowired
    private CommentRepository commentRepository;

    public CommentService(CommentRepository commentRepository) {
        this.commentRepository = commentRepository;
    }

    public List<CommentProjection> listOfComments(Photo photo) {
        return commentRepository.findComments(photo.getId());
    }

}
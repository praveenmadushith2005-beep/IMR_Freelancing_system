
import { useState } from 'react';
import { Star } from 'lucide-react';

import {
  useFreelancer
} from '../../context/FreelancerContext.jsx';

function ClientReviewForm({ assignment }) {

  const {
    profile,
    myReviews,
    setMyReviews
  } = useFreelancer();

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const existingReview = myReviews.find(
    review =>
      review.Assignment_ID === assignment.Assignment_ID &&
      review.Reviewer_Type === 'Freelancer'
  );

  function submitReview(event) {

    event.preventDefault();

    if (
      existingReview ||
      assignment.Freelancer_ID !== profile.Freelancer_ID ||
      assignment.Assignment_Status !== 'Completed' ||
      !comment.trim() ||
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5
    ) {
      return;
    }

    setMyReviews(previous => {

      if (previous.some(
        review =>
          review.Assignment_ID === assignment.Assignment_ID &&
          review.Reviewer_Type === 'Freelancer'
      )) {
        return previous;
      }

      return [
        ...previous,
        {
          Review_ID: Math.max(
            0,
            ...previous.map(r => r.Review_ID)
          ) + 1,

          Assignment_ID: assignment.Assignment_ID,
          Reviewer_Type: 'Freelancer',
          Rating: rating,
          Comment: comment.trim(),
          Review_Date: new Date()
            .toISOString()
            .slice(0, 10)
        }
      ];
    });
  }

  if (existingReview) {
    return (
      <div className="proposal-letter">

        <h4>
          Your Review — {existingReview.Rating}/5
        </h4>

        <p>{existingReview.Comment}</p>

        <span className="fm-status">
          Review Submitted
        </span>

      </div>
    );
  }

  return (
    <form
      className="fm-form"
      onSubmit={submitReview}
    >

      <label>
        Rate your experience
      </label>

      <div className="wh-stars">

        {[1, 2, 3, 4, 5].map(number => (

          <button
            type="button"
            key={number}
            aria-label={`Rate ${number} out of 5`}
            aria-pressed={rating === number}
            onClick={() => setRating(number)}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer'
            }}
          >

            <Star
              size={28}
              color={number <= rating
                ? '#EAB308'
                : '#CBD5E1'}
              fill={number <= rating
                ? '#EAB308'
                : 'none'}
            />

          </button>

        ))}

        <span>{rating}/5</span>

      </div>

      <label>
        Your Feedback

        <textarea
          rows={4}
          value={comment}
          onChange={e => setComment(e.target.value)}
          placeholder="Describe your experience with this client..."
          required
        />

      </label>

      <button
        type="submit"
        className="fm-primary-btn"
        disabled={!comment.trim()}
      >
        <Star size={18} />
        Submit Review
      </button>

    </form>
  );
}

export default ClientReviewForm;
